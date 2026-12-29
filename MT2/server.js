const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

function serveHtml(res, fileName) {
  const filePath = path.join(__dirname, 'views', fileName);

  fs.readFile(filePath, 'utf8', (err, html) => {
    if (err) {
      res.status(500).type('text/plain').send('Error loading HTML file');
      return;
    }

    res.status(200).type('text/html').send(html);
    
  });
}

app.get('/', (req, res) => {
  serveHtml(res, 'index.html');
});

app.get('/about', (req, res) => {
  serveHtml(res, 'about.html');
});

app.get('/contact', (req, res) => {
  serveHtml(res, 'contact.html');
});

app.use((req, res) => {
  res.status(404).type('text/plain').send('404 - Page Not Found');
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
