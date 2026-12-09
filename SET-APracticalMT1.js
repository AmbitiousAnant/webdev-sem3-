const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;
const books = [
    { id: 1, title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', category: 'Fiction' },
    { id: 2, title: 'To Kill a Mockingbird', author: 'Harper Lee', category: 'Classic' },
    { id: 3, title: 'A Brief History of Time', author: 'Stephen Hawking', category: 'Science' },
    { id: 4, title: 'The Hobbit', author: 'J. R. R. Tolkien', category: 'Fantasy' }
];
let nextId = 5;

function sendJson(res, status, data) {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(data));
}

function readBody(req) {
    return new Promise((resolve, reject) => {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', () => {
            try {
                resolve(JSON.parse(body));
            } catch {
                reject(new Error('Request body must be valid JSON'));
            }
        });
        req.on('error', reject);
    });
}

function validateBook(book) {
    if (!book || typeof book !== 'object' || Array.isArray(book)) return null;
    const { title, author, category } = book;
    if (![title, author, category].every(
        value => typeof value === 'string' && value.trim()
    )) return null;
    return { title: title.trim(), author: author.trim(), category: category.trim() };
}

function getBookId(idText, res) {
    const id = Number(idText);
    if (!Number.isInteger(id) || id < 1) {
        sendJson(res, 400, { error: 'Book ID must be a positive number' });
        return null;
    }
    return id;
}

// Controllers
function getAllBooks(url, res) {
    const filter = (url.searchParams.get('filter') || '').toLowerCase();
    const result = books.filter(book =>
        !filter || [book.title, book.author, book.category].some(
            value => value.toLowerCase().includes(filter)
        )
    );
    sendJson(res, 200, result);
}

function getBookById(id, res) {
    const book = books.find(item => item.id === id);
    if (!book) return sendJson(res, 404, { error: 'Book not found' });
    sendJson(res, 200, book);
}

async function createBook(req, res) {
    try {
        const book = validateBook(await readBody(req));
        if (!book) return sendJson(res, 400, { error: 'Title, author, and category are required' });
        const newBook = { id: nextId++, ...book };
        books.push(newBook);
        sendJson(res, 201, newBook);
    } catch (error) {
        sendJson(res, 400, { error: error.message });
    }
}

async function updateBook(req, id, res) {
    try {
        const index = books.findIndex(book => book.id === id);
        if (index === -1) return sendJson(res, 404, { error: 'Book not found' });
        const book = validateBook(await readBody(req));
        if (!book) return sendJson(res, 400, { error: 'Title, author, and category are required' });
        books[index] = { id, ...book };
        sendJson(res, 200, books[index]);
    } catch (error) {
        sendJson(res, 400, { error: error.message });
    }
}

function deleteBook(id, res) {
    const index = books.findIndex(book => book.id === id);
    if (index === -1) return sendJson(res, 404, { error: 'Book not found' });
    const deletedBook = books.splice(index, 1)[0];
    sendJson(res, 200, { message: 'Book deleted', book: deletedBook });
}

async function handleBookRoutes(req, res, url) {
    const match = url.pathname.match(/^\/books(?:\/([^/]+))?$/);
    if (!match) return sendJson(res, 404, { error: 'Route not found' });

    const idText = match[1];
    if (req.method === 'GET' && idText === undefined) return getAllBooks(url, res);
    if (req.method === 'POST' && idText === undefined) return createBook(req, res);
    if (idText === undefined) return sendJson(res, 405, { error: 'Method not allowed' });

    const id = getBookId(idText, res);
    if (id === null) return;
    if (req.method === 'GET') return getBookById(id, res);
    if (req.method === 'PUT') return updateBook(req, id, res);
    if (req.method === 'DELETE') return deleteBook(id, res);
    sendJson(res, 405, { error: 'Method not allowed' });
}

function createServer() {
    return http.createServer((req, res) => {
        const url = new URL(req.url, 'http://localhost');

        if (req.method === 'GET' && url.pathname === '/') {
            fs.readFile(path.join(__dirname, 'SET-APracticalMT1.html'), (error, page) => {
                if (error) {
                    res.writeHead(500);
                    return res.end('Could not load the library page');
                }
                res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
                res.end(page);
            });
            return;
        }

        handleBookRoutes(req, res, url);
    });
}

if (require.main === module) {
    createServer().listen(PORT, () => {
        console.log(`Student library running at http://localhost:${PORT}`);
    });
}

module.exports = { createServer, books };
