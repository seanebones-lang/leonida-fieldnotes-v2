import http from 'node:http';
import { appendFileSync } from 'node:fs';
const ORIGIN = 'https://gtavi.nexteleven.dev';
const server = http.createServer(async (req, res) => {
  try {
    const r = await fetch(ORIGIN + req.url, { headers: { 'user-agent': 'live-smoke-proxy' } });
    const buf = Buffer.from(await r.arrayBuffer());
    if (r.status >= 400) appendFileSync('/tmp/proxy.log', req.method + ' ' + req.url + ' -> ' + r.status + '\n');
    res.writeHead(r.status, { 'content-type': r.headers.get('content-type') || 'application/octet-stream', 'cache-control': 'no-store' });
    res.end(buf);
  } catch (e) { appendFileSync('/tmp/proxy.log', req.method + ' ' + req.url + ' -> PROXYERR\n'); res.writeHead(502); res.end('proxy error'); }
});
server.listen(8937, '127.0.0.1', () => console.log('proxy up'));
