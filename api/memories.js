import { list, put } from '@vercel/blob';

const archivePath = 'badmoos/archive.json';

async function readArchive() {
  const result = await list({ prefix: archivePath, limit: 1 });
  const blob = result.blobs[0];
  if (!blob) return { photos: [], sender: '', message: '' };
  const response = await fetch(blob.url);
  return response.ok ? response.json() : { photos: [], sender: '', message: '' };
}

function json(response, status = 200) {
  return new Response(JSON.stringify(response), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8' }
  });
}

export default async function handler(request) {
  if (request.method === 'GET') {
    try {
      return json(await readArchive());
    } catch (error) {
      return json({ error: 'Archive is not configured yet.' }, 503);
    }
  }

  if (request.method !== 'POST') {
    return json({ error: 'Method not allowed' }, 405);
  }

  try {
    const body = await request.json();
    const archive = await readArchive();

    if (body.type === 'note') {
      archive.sender = String(body.sender || '').slice(0, 120);
      archive.message = String(body.message || '').slice(0, 2000);
    }

    if (body.type === 'photo' && typeof body.dataUrl === 'string') {
      const match = body.dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
      if (!match) return json({ error: 'Only image data is accepted.' }, 400);
      const [, contentType, encoded] = match;
      const extension = contentType.split('/')[1].replace('jpeg', 'jpg');
      const photo = await put(`badmoos/photos/${crypto.randomUUID()}.${extension}`, Buffer.from(encoded, 'base64'), {
        access: 'public',
        contentType,
        addRandomSuffix: false
      });
      archive.photos = [...archive.photos, photo.url].slice(0, 40);
    }

    await put(archivePath, JSON.stringify(archive), {
      access: 'public',
      contentType: 'application/json',
      addRandomSuffix: false,
      allowOverwrite: true
    });
    return json(archive, 201);
  } catch (error) {
    return json({ error: 'Could not save to the shared archive.' }, 500);
  }
}
