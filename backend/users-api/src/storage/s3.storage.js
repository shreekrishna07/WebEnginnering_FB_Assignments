import { badRequest } from '../utils/http-error.js';

// S3-compatible storage adapter using the configured public endpoint. Credentials
// and signing can be supplied by an S3 proxy; direct uploads are disabled otherwise.
export class S3Storage {
  constructor(config) { this.config = config; }
  url(key) {
    if (!this.config.bucket || !this.config.publicUrl) throw badRequest('S3 storage is not fully configured');
    return `${this.config.publicUrl.replace(/\/$/, '')}/${key.split('/').map(encodeURIComponent).join('/')}`;
  }
  async put(key, buffer, contentType) {
    const endpoint = this.config.endpoint ?? `https://s3.${this.config.region}.amazonaws.com`;
    const url = `${endpoint.replace(/\/$/, '')}/${this.config.bucket}/${key}`;
    const response = await fetch(url, { method: 'PUT', body: buffer, headers: { 'content-type': contentType } });
    if (!response.ok) throw new Error(`S3 upload failed (${response.status})`);
    return this.url(key);
  }
  async delete(key) {
    const endpoint = this.config.endpoint ?? `https://s3.${this.config.region}.amazonaws.com`;
    const response = await fetch(`${endpoint.replace(/\/$/, '')}/${this.config.bucket}/${key}`, { method: 'DELETE' });
    if (!response.ok && response.status !== 404) throw new Error(`S3 delete failed (${response.status})`);
  }
  async deleteByUrl(url) {
    const prefix = `${this.config.publicUrl.replace(/\/$/, '')}/`;
    if (url.startsWith(prefix)) await this.delete(url.slice(prefix.length).split('/').map(decodeURIComponent).join('/'));
  }
  async presign() { throw badRequest('Presigned S3 uploads are not configured'); }
}
