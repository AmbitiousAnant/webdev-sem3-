import React, { useState, useEffect } from 'react'
import { Clock, X } from 'lucide-react'

function getISTCutoffStatus(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now)

  const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? 0)
  const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? 0)
  const isBeforeCutoff = hour < 8
  const minutesLeft = isBeforeCutoff ? 8 * 60 - (hour * 60 + minute) : 0
  const hoursLeft = Math.floor(minutesLeft / 60)
  const minsLeft = minutesLeft % 60

  return { isBeforeCutoff, hoursLeft, minsLeft }
}

function formatRemainingTime(hoursLeft, minsLeft) {
  if (hoursLeft > 0 && minsLeft > 0) return `${hoursLeft}h ${minsLeft}m`
  if (hoursLeft > 0) return `${hoursLeft}h`
  return `${Math.max(1, minsLeft)}m`
}

export default function OrderCutoffBanner() {
  const [isDismissed, setIsDismissed] = useState(false)
  const [status, setStatus] = useState(() => getISTCutoffStatus())

  useEffect(() => {
    const intervalId = setInterval(() => {
      setStatus(getISTCutoffStatus())
    }, 30000)

    return () => clearInterval(intervalId)
  }, [])

  if (isDismissed) return null

  const { isBeforeCutoff, hoursLeft, minsLeft } = status
  const remainingText = formatRemainingTime(hoursLeft, minsLeft)

  return (
    <aside
      aria-label="Order processing cutoff notice"
      className="sticky top-16 z-[45] w-full px-3 sm:px-6 pt-3 pb-1 pointer-events-none flex justify-center"
    >
      <div className="pointer-events-auto max-w-3xl w-full bg-[#1a1917]/95 text-[#d4cebd] backdrop-blur-md border border-[#c25134]/40 rounded-2xl px-3.5 sm:px-5 py-2.5 shadow-[0_10px_30px_rgba(0,0,0,0.45)] flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="bg-[#c25134] text-[#d4cebd] p-1.5 sm:p-2 rounded-xl shrink-0 shadow-md">
            <Clock className="w-4 h-4" />
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span
                className={`inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border shrink-0 ${
                  isBeforeCutoff
                    ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                    : 'bg-[#c25134]/20 text-[#e07d63] border-[#c25134]/35'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    isBeforeCutoff ? 'bg-emerald-400 animate-pulse' : 'bg-[#c25134]'
                  }`}
                />
                {isBeforeCutoff ? 'Same-Day Open' : 'Next Working Day'}
              </span>

              <p className="text-xs sm:text-sm font-semibold text-white leading-snug">
                Orders before <span className="text-[#e07d63] font-bold">8:00 AM</span> are processed the same day — otherwise the next working day.
              </p>
            </div>

            {isBeforeCutoff && (
              <p className="text-[11px] text-[#a09c91] mt-0.5">
                Order within <span className="text-[#d4cebd] font-semibold">{remainingText}</span> (IST) for same-day processing.
              </p>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsDismissed(true)}
          className="text-[#a09c91] hover:text-[#d4cebd] p-1 rounded-lg transition-colors shrink-0"
          title="Dismiss notice"
          aria-label="Dismiss order cutoff notice"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </aside>
  )
}
