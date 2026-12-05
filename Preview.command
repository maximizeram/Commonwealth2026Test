#!/bin/sh
cd "$(dirname "$0")" || exit 1

if command -v node >/dev/null 2>&1; then
  node <<'NODE'
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { execFile } = require('node:child_process');
const root = process.cwd();
const types = {
  '.css': 'text/css; charset=utf-8', '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml'
};
const server = http.createServer((request, response) => {
  let pathname;
  try { pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname); }
  catch { response.writeHead(400).end('Bad request'); return; }
  const file = path.resolve(root, pathname === '/' ? 'index.html' : `.${pathname}`);
  if (file !== root && !file.startsWith(root + path.sep)) { response.writeHead(403).end('Forbidden'); return; }
  fs.readFile(file, (error, data) => {
    if (error) { response.writeHead(404).end('Not found'); return; }
    response.writeHead(200, { 'Content-Type': types[path.extname(file).toLowerCase()] || 'application/octet-stream' });
    response.end(data);
  });
});
server.listen(8000, '127.0.0.1', () => {
  console.log('Preview running at http://127.0.0.1:8000/ — press Control-C to stop.');
  execFile('open', ['http://127.0.0.1:8000/'], () => {});
});
NODE
else
  python3 -m http.server 8000 --bind 127.0.0.1
fi
