import {createHash} from 'node:crypto';
import {createReadStream} from 'node:fs';
import {stat} from 'node:fs/promises';
import {resolve} from 'node:path';
import registry from './asset-registry.json' with {type: 'json'};

export async function inspectAssets(root, id) {
  const selection = id ? registry.assets.filter(asset => asset.id === id) : registry.assets;
  if (!selection.length) throw new Error(`Asset chưa đăng ký: ${id}`);
  return Promise.all(selection.map(async asset => {
    const files = await Promise.all(asset.files.map(async path => {
      const target = resolve(root, path);
      const entry = await stat(target).catch(error => {
        if (error.code !== 'ENOENT') throw error;
      });
      if (!entry?.isFile()) return {path, status: 'missing'};
      if (!id) return {path, status: 'available'};
      const hash = createHash('sha256');
      for await (const chunk of createReadStream(target)) hash.update(chunk);
      const sha256 = hash.digest('hex');
      const expected = asset.sha256?.[path];
      return {path, sha256, status: !expected ? 'hashed' : expected === sha256 ? 'verified' : 'changed'};
    }));
    return {id: asset.id, kind: asset.kind, files};
  }));
}
