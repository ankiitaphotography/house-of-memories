# House of Memories

Studio workspace for House of Memories — Next.js + Material UI dashboard. Dummy data only for now; MySQL can be wired later.

## Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Dummy login

- Email: `admin@houseofmemories.com`
- Password: `Hom@2026`

Aliases that also work: `admin` / `admin123`.

## Uploads on Hostinger (survive auto-deploy)

Auto-deploy replaces the app folder, so files inside the repo are wiped. Store uploads **outside** the deployed app:

1. On the server, create a folder outside the site deploy path, e.g.  
   `/home/USER/persistent/house-of-memories-uploads`
2. Move any existing files from `public/uploads` into that folder (one-time).
3. In Hostinger env / `.env`, set:

```bash
UPLOAD_DIR=/home/USER/persistent/house-of-memories-uploads
```

4. Redeploy. New uploads go to `UPLOAD_DIR` and are served at `/uploads/<filename>`.

Locally, files go to `storage/uploads` (gitignored).
