/**
 * 零依赖本地静态服务器（可选）
 *
 * 用途：当浏览器不允许 file:// 协议打开摄像头（例如 Safari / iOS / 部分手机浏览器）时，
 *      用 http://localhost 访问页面即可获得"安全上下文"，从而正常调用摄像头。
 *
 * 使用：node server.mjs          （默认 8000 端口）
 *      node server.mjs 8080     （自定义端口）
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.argv[2]) || 8000;

// 常见静态资源的 MIME 类型
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.wasm': 'application/wasm',
  '.task': 'application/octet-stream',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

const server = http.createServer((req, res) => {
  // 解析请求路径，默认返回 index.html
  const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
  let filePath = path.join(ROOT, urlPath === '/' ? 'index.html' : urlPath);

  // 阻止路径穿越到项目目录之外
  if (!filePath.startsWith(ROOT)) {
    res.writeHead(403).end('Forbidden');
    return;
  }

  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('404 Not Found');
      return;
    }
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
    });
    fs.createReadStream(filePath).pipe(res);
  });
});

server.listen(PORT, () => {
  console.log('深蹲计数器已启动：');
  console.log(`  本机访问   http://localhost:${PORT}`);
  console.log('手机访问   让手机与电脑连同一 WiFi，用电脑内网 IP 替换 localhost 即可（注意部分浏览器要求 HTTPS）');
  console.log('按 Ctrl+C 停止服务');
});
