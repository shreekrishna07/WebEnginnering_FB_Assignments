import { mkdir, readFile, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { badRequest } from '../utils/http-error.js';

export class LocalDiskStorage {
  constructor({ dir, publicBaseUrl }) {
    this.dir = path.resolve(dir);
    this.publicBaseUrl = publicBaseUrl.replace(/\/$/, '');
  }
  async put(key, buffer) {
    const target = path.resolve(this.dir, key);
    if (!target.startsWith(`${this.dir}${path.sep}`)) throw badRequest('Invalid storage key');
    await mkdir(path.dirname(target), { recursive: true });
    await writeFile(target, buffer, { flag: 'wx' });
    return this.url(key);
  }
  url(key) { return `${this.publicBaseUrl}/uploads/${key.split('/').map(encodeURIComponent).join('/')}`; }
  async get(key) { return readFile(path.resolve(this.dir, key)); }
  async deleteByUrl(url) {
    const prefix = `${this.publicBaseUrl}/uploads/`;
    if (!url.startsWith(prefix)) return;
    const key = url.slice(prefix.length).split('/').map(decodeURIComponent).join('/');
    await unlink(path.resolve(this.dir, key)).catch((error) => { if (error.code !== 'ENOENT') throw error; });
  }
  async delete(key) { await unlink(path.resolve(this.dir, key)).catch((error) => { if (error.code !== 'ENOENT') throw error; }); }
  async presign() { throw badRequest('Direct uploads require S3 storage'); }
}
