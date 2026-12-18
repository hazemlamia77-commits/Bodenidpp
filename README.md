# Yeni Hayat Contracting

A bilingual (English / Arabic) design-led contracting website with a protected, persistent lead CRM.

## Run locally

```bash
npm install
npm run dev
```

Open the address printed by the server (default `http://localhost:24678`). The development CRM preview uses:

- **Username:** `admin`
- **Password:** `YeniHayat!2026`

The preview login is intentionally development-only. Before production, set `CRM_USERNAME`, `CRM_PASSWORD`, and a long random `SESSION_SECRET` in the deployment environment. Production startup refuses to run without them. The CRM uses an HTTP-only, same-site signed session cookie; lead records are persisted to `data/leads.json` (which is git-ignored). Use a managed database and persistent session/data storage for a multi-instance production deployment.

## Build

```bash
npm run build
npm start
```

The public enquiry form creates CRM leads. The `/crm` area is protected by username and password and includes lead search, pipeline status updates, summary metrics, and manual lead creation. Development previews start with clearly marked fictional records; a fresh production environment starts empty.
