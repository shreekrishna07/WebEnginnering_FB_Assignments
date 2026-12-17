import { badRequest } from '../utils/http-error.js';

// Minimal multipart file handling for the single expected image field. The request
// body is buffered with a strict limit before extracting the file payload.
export function createImageUpload({ fieldName, maxBytes }) {
  return (req, res, next) => {
    if (!req.is('multipart/form-data')) return next(badRequest('Expected multipart/form-data'));
    const chunks = [];
    let length = 0;
    req.on('data', (chunk) => {
      length += chunk.length;
      if (length > maxBytes + 64 * 1024) req.destroy();
      else chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        if (length > maxBytes + 64 * 1024) throw badRequest('Avatar exceeds the upload size limit');
        const body = Buffer.concat(chunks);
        const boundary = /boundary=(?:"([^"]+)"|([^;]+))/i.exec(req.headers['content-type'])?.slice(1).find(Boolean);
        if (!boundary) throw badRequest('Invalid multipart request');
        const parts = body.toString('latin1').split(`--${boundary}`);
        const part = parts.find((item) => item.includes(`name="${fieldName}"`));
        if (!part) throw badRequest(`Missing ${fieldName} image`);
        const divider = part.indexOf('\r\n\r\n');
        const headers = part.slice(0, divider);
        const data = part.slice(divider + 4).replace(/\r\n$/, '');
        const type = /content-type:\s*([^\r\n]+)/i.exec(headers)?.[1];
        req.file = { buffer: Buffer.from(data, 'latin1'), mimetype: type };
        if (req.file.buffer.length > maxBytes) throw badRequest('Avatar exceeds the upload size limit');
        next();
      } catch (error) { next(error); }
    });
    req.on('error', next);
  };
}
