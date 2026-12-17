import { badRequest } from '../utils/http-error.js';

export class AvatarController {
  constructor(avatarService) {
    this.avatars = avatarService;
  }

  upload = async (req, res) => {
    if (!req.file) throw badRequest('An avatar image is required');
    res.json({ data: await this.avatars.upload(req.params.id, req.file) });
  };

  remove = async (req, res) => {
    await this.avatars.remove(req.params.id);
    res.status(204).end();
  };

  presign = async (req, res) => {
    res.json({ data: await this.avatars.presign(req.params.id, req.body) });
  };

  complete = async (req, res) => {
    res.json({ data: await this.avatars.complete(req.params.id, req.body.key) });
  };
}
