import { randomUUID } from 'node:crypto';
import { badRequest, notFound } from '../utils/http-error.js';

export class AvatarService {
  constructor(users, images, storage, { maxBytes }) {
    this.users = users;
    this.images = images;
    this.storage = storage;
    this.maxBytes = maxBytes;
  }

  async upload(id, file) {
    const image = this.images.validate(file.buffer, file.mimetype);
    if (image.buffer.length > this.maxBytes) throw badRequest('Avatar exceeds the upload size limit');
    const key = `avatars/${id}/${randomUUID()}`;
    const url = await this.storage.put(key, image.buffer, image.contentType);
    return this.users.update(id, { avatarUrl: url });
  }

  async remove(id) {
    const user = await this.users.getById(id);
    if (!user) throw notFound(`User ${id} does not exist`);
    if (user.avatarUrl) await this.storage.deleteByUrl?.(user.avatarUrl);
    return this.users.update(id, { avatarUrl: null });
  }

  async presign(id, { contentType, size }) {
    if (size > this.maxBytes) throw badRequest('Avatar exceeds the upload size limit');
    const key = `avatars/${id}/${randomUUID()}`;
    return this.storage.presign(key, contentType, size);
  }

  async complete(id, key) {
    if (!key.startsWith(`avatars/${id}/`)) throw badRequest('Invalid avatar upload key');
    const url = await this.storage.url(key);
    return this.users.update(id, { avatarUrl: url });
  }
}
