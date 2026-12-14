# Exergy3 website

A responsive React website with an Express API for contact enquiries and career applications.

## Project layout

- `frontend/` — React, Vite, React Router and page-specific CSS.
- `backend/` — Express API, form validation and local CV upload storage.
- `backend/data/inquiries.jsonl` — enquiries and applications, one JSON record per line.
- `backend/uploads/` — uploaded CV files.

## Run locally

Open two terminals from the project folder.

```powershell
cd backend
npm install
npm run dev
```

```powershell
cd frontend
npm install
npm run dev
```

Then open the Vite URL shown in the frontend terminal (usually `http://localhost:5173`). The API listens on `http://localhost:4000`. Set `VITE_API_URL` in `frontend/.env` if the API uses a different URL. Set `PORT` and `FRONTEND_ORIGIN` in the backend environment when deploying.

## Pages

Home, Solutions, Industries, Projects, Annandale Distillery case study, About, Careers, News and Contact. The enquiry form and careers application form submit to the Express API. The careers form accepts PDF and Word documents up to 10 MB.

## Notes

This is an independent implementation based on the public Exergy3 website. Photos are loaded from Unsplash; replace them with licensed brand assets before production. Form submissions are stored locally as JSON Lines and uploaded CVs are stored in `backend/uploads/`. Connect a production database, private file storage and email delivery before deploying for public use.
