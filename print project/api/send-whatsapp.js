const DEFAULT_SANDBOX_NUMBER = '+14155238886'
const MAX_BODY_LENGTH = 1550
const MAX_ITEMS = 30

function cleanText(value, maxLen = 120) {
  if (value === null || value === undefined) return ''
  return String(value)
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim()
    .slice(0, maxLen)
}

function normalizePhone(raw) {
  if (!raw || typeof raw !== 'string') return null
  const stripped = raw.replace(/^whatsapp:/i, '').trim()
  const digits = stripped.replace(/\D/g, '')

  if (digits.length === 10) {
    return `+91${digits}`
  }
  if (digits.length === 12 && digits.startsWith('91')) {
    return `+${digits}`
  }
  if (stripped.startsWith('+') && digits.length >= 10 && digits.length <= 15) {
    return `+${digits}`
  }
  return null
}

function normalizeWhatsappAddress(raw) {
  const normalized = normalizePhone(raw)
  return normalized ? `whatsapp:${normalized}` : null
}

function getSafeBaseUrl(req) {
  const candidates = [process.env.APP_URL, req.headers?.origin]
  for (const candidate of candidates) {
    if (!candidate || typeof candidate !== 'string') continue
    try {
      const parsed = new URL(candidate)
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return parsed.origin
      }
    } catch {
      // Ignore invalid origin strings
    }
  }
  return ''
}

function buildOrderMessage({ studentName, rollNumber, items, totalPrice, upiId, upiPayeeName, trackUrl }) {
  const safeName = cleanText(studentName, 60) || 'Student'
  const safeRoll = cleanText(rollNumber, 40) || 'N/A'
  const formattedTotal = Number(totalPrice).toFixed(2).replace(/\.00$/, '')

  const itemLines = items.slice(0, MAX_ITEMS).map((item) => {
    const type = cleanText(item?.item_type, 30) || 'Item'
    const details = cleanText(item?.item_details, 90)
    const copies = Math.max(1, parseInt(item?.copies, 10) || 1)
    const itemTotal = Number.isFinite(Number(item?.total_price)) ? Number(item.total_price) : 0
    const qtyLabel = type === 'Print' ? ` (${copies} ${copies === 1 ? 'copy' : 'copies'})` : ` (×${copies})`
    const detailPart = details ? ` — ${details}` : ''
    return `• ${type}${detailPart}${qtyLabel} — ₹${itemTotal}`
  })

  if (items.length > MAX_ITEMS) {
    itemLines.push(`• ...and ${items.length - MAX_ITEMS} more item(s)`)
  }

  const paymentLines = upiId
    ? [
        '*Payment via UPI:*',
        `UPI ID: ${upiId}`,
        `Payee: ${upiPayeeName}`,
        `Amount: ₹${formattedTotal}`,
        `Note: Mention Roll No (${safeRoll}) when paying.`,
      ]
    : [
        '*Payment:*',
        `Amount due: ₹${formattedTotal}`,
        'UPI payment details will be shared shortly.',
      ]

  const lines = [
    '*Print Studio — Order Confirmed* ✅',
    '',
    `Hi ${safeName}, your order has been placed!`,
    '',
    `*Roll No:* ${safeRoll}`,
    '*Status:* Pending (Order Received)',
    '',
    '*Items:*',
    ...itemLines,
    '',
    `*Total Amount:* ₹${formattedTotal}`,
    '',
    ...paymentLines,
    '',
    '*Processing Time:* Orders before 8:00 AM IST are processed the same day — otherwise the next working day.',
  ]

  if (trackUrl) {
    lines.push('', `Track your order: ${trackUrl}`)
  }

  const fullMessage = lines.join('\n')
  if (fullMessage.length <= MAX_BODY_LENGTH) return fullMessage

  // Fallback compact summary if item descriptions push body past Twilio's limit
  const compactLines = [
    '*Print Studio — Order Confirmed* ✅',
    '',
    `Hi ${safeName}, your order (${items.length} item${items.length === 1 ? '' : 's'}) has been placed!`,
    `*Roll No:* ${safeRoll}`,
    '*Status:* Pending (Order Received)',
    `*Total Amount:* ₹${formattedTotal}`,
    '',
    ...paymentLines,
    '',
    '*Processing Time:* Orders before 8:00 AM IST are processed the same day — otherwise the next working day.',
  ]

  if (trackUrl) {
    compactLines.push('', `Track your order: ${trackUrl}`)
  }

  return compactLines.join('\n').slice(0, MAX_BODY_LENGTH)
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ ok: false, message: 'Method not allowed.' })
  }

  const accountSid = (process.env.TWILIO_ACCOUNT_SID || '').trim()
  const authToken = (process.env.TWILIO_AUTH_TOKEN || '').trim()
  const fromNumber = normalizePhone(process.env.TWILIO_WHATSAPP_FROM || DEFAULT_SANDBOX_NUMBER)
  const upiId = (process.env.UPI_ID || '').trim()
  const upiPayeeName = cleanText(process.env.UPI_PAYEE_NAME || 'Print Studio', 60)
  const sandboxJoinCode = (process.env.TWILIO_SANDBOX_JOIN_CODE || process.env.VITE_TWILIO_SANDBOX_JOIN_CODE || '').trim()

  if (!accountSid || !authToken || !fromNumber) {
    return res.status(503).json({
      ok: false,
      notConfigured: true,
      message: 'Twilio WhatsApp credentials are not configured on the server.',
    })
  }

  let body = req.body
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body)
    } catch {
      return res.status(400).json({ ok: false, message: 'Invalid JSON request body.' })
    }
  }

  if (!body || typeof body !== 'object') {
    return res.status(400).json({ ok: false, message: 'Missing request payload.' })
  }

  const toAddress = normalizeWhatsappAddress(body.phone)
  if (!toAddress) {
    return res.status(400).json({ ok: false, message: 'A valid WhatsApp phone number is required.' })
  }

  const items = Array.isArray(body.items) ? body.items : []
  if (items.length === 0) {
    return res.status(400).json({ ok: false, message: 'Order items are required.' })
  }

  const totalPrice = Number(body.totalPrice)
  if (!Number.isFinite(totalPrice) || totalPrice < 0) {
    return res.status(400).json({ ok: false, message: 'A valid totalPrice is required.' })
  }

  const baseUrl = getSafeBaseUrl(req)
  const trackUrl = baseUrl ? `${baseUrl}/track` : ''

  const messageBody = buildOrderMessage({
    studentName: body.studentName,
    rollNumber: body.rollNumber,
    items,
    totalPrice,
    upiId,
    upiPayeeName,
    trackUrl,
  })

  const formParams = new URLSearchParams({
    From: `whatsapp:${fromNumber}`,
    To: toAddress,
    Body: messageBody,
  })

  const twilioUrl = `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(accountSid)}/Messages.json`
  const basicAuth = Buffer.from(`${accountSid}:${authToken}`).toString('base64')

  try {
    const twilioResponse = await fetch(twilioUrl, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${basicAuth}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: formParams.toString(),
    })

    const data = await twilioResponse.json().catch(() => ({}))

    if (!twilioResponse.ok) {
      const errorCode = data?.code
      const sandboxJoinRequired = errorCode === 63015 || errorCode === 63016
      console.error('Twilio API error:', { status: twilioResponse.status, code: errorCode })

      return res.status(sandboxJoinRequired ? 422 : 502).json({
        ok: false,
        errorCode,
        sandboxJoinRequired,
        sandboxNumber: sandboxJoinRequired ? fromNumber : undefined,
        joinCode: sandboxJoinRequired && sandboxJoinCode ? sandboxJoinCode : undefined,
        message: sandboxJoinRequired
          ? 'Recipient must join the Twilio WhatsApp Sandbox before receiving messages.'
          : data?.message || 'Failed to send WhatsApp notification via Twilio.',
      })
    }

    return res.status(200).json({
      ok: true,
      sid: data.sid,
      status: data.status,
    })
  } catch (err) {
    console.error('Unexpected error calling Twilio:', err?.message)
    return res.status(502).json({
      ok: false,
      message: 'Could not reach Twilio WhatsApp API.',
    })
  }
}
