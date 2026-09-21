# BADMOOS Birthday Edition

This is now a Vercel-ready full-stack birthday site.

## Deploy

1. Push this folder to GitHub.
2. Import the repository into Vercel.
3. In the Vercel project, create a **Blob** store from Storage > Blob and connect it to the project.
4. Deploy. Vercel will provide `BLOB_READ_WRITE_TOKEN` automatically.

The site can still be opened directly as `bhatia.html`, but shared photos require the deployed URL. On Vercel, uploaded photos are stored in Vercel Blob and are visible to every visitor. The API is in `api/memories.js`.

## Local development

Run `npm install`, then `npm run dev` with the Vercel CLI. The shared API requires a connected Vercel Blob store; without it, the page falls back to browser-local storage.
