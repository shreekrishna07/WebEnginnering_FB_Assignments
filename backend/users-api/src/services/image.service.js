import { badRequest } from '../utils/http-error.js';

// Accept common raster image types by checking their signatures instead of trusting
// the filename or the multipart Content-Type supplied by the client.
export class ImageService {
  validate(buffer, contentType) {
    const signatures = {
      'image/png': buffer?.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])),
      'image/jpeg': buffer?.[0] === 0xff && buffer?.[1] === 0xd8 && buffer?.[2] === 0xff,
      'image/gif': buffer?.subarray(0, 3).toString() === 'GIF',
      'image/webp': buffer?.subarray(0, 4).toString() === 'RIFF' && buffer?.subarray(8, 12).toString() === 'WEBP',
    };
    if (!signatures[contentType]) throw badRequest('Avatar must be a PNG, JPEG, GIF, or WebP image');
    return { buffer, contentType };
  }
}
