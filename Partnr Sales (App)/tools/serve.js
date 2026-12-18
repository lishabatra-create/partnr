// Static server for the SE app: node tools/serve.js [port]  (default 5174)
// Logs every missing file so broken image/font paths show up in the terminal.
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'); const port = +process.argv[2] || 5174;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.otf': 'font/otf', '.json': 'application/json' };
http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html';
  const f = path.join(root, p); if (!f.startsWith(root)) { res.writeHead(403); return res.end(); }
  fs.readFile(f, (e, b) => {
    if (e) { console.log('404', p); res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': types[path.extname(f).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' }); res.end(b);
  });
}).listen(port, () => console.log('Serving SE app on http://localhost:' + port));
