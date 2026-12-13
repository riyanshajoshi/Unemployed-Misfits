# Unemployed Misfits

**AI-Powered Job Recommendation and Career Assistance Platform**

Unemployed Misfits helps students and job seekers discover relevant opportunities, prepare targeted applications and manage their career development from a unified dashboard.

[Original live application](https://unemployedmisfits-nu.vercel.app/) · [Local database demonstration guide](MERN_DEMO.md)

The live link points to the original deployment. This repository includes an additional local Express/MongoDB application-tracking implementation; the live deployment does not demonstrate that integration.

## Features

- Resume analysis and personalized job recommendations with match scores.
- Filters for job roles, employment types and regions.
- Save jobs, open application links and manage application status in My Applications.
- AI-assisted resume tailoring and personalized cover letters.
- Skill gap analysis, project roadmaps, portfolio building and interview preparation.
- Persistent application tracking with MongoDB in database mode.

## Technology stack

| Layer | Technologies |
| --- | --- |
| Frontend | React, TypeScript, Vite, Tailwind CSS, React Router |
| Application tracking API | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| AI services | Python, FastAPI, Google GenAI and external job services |

React uses reusable components and props, Context API and `useReducer` for shared state, `useEffect` for synchronization, custom hooks, conditional rendering, event handling and React Router for navigation.

## Architecture

```mermaid
flowchart TD
    A[React frontend] -->|Fetch / JSON| B[Express REST API]
    B -->|Mongoose CRUD| C[(MongoDB applications)]
    A -->|HTTP requests| D[FastAPI AI services]
    D --> E[AI and job providers]
```

In database mode, the Vite development proxy forwards `/api/applications` to Express on port 5001. The React store reloads application records after successful mutations. Other `/api` requests go to the AI service on port 8000. Without database mode, application tracking uses browser storage.

## Project structure

```text
src/
  components/          Reusable UI components
  pages/               Application screens
  hooks/               Custom hooks
  store/               Context and reducer state
  services/            Frontend application API client
  types/               TypeScript types
  App.tsx              Routing
express-backend/
  server.js            Express server and MongoDB connection
  models/Application.js
  routes/applicationRoutes.js
backend/               Existing AI and job services
api/                   Original Vercel API entry point
public/                Static assets
```

## Local setup (Windows PowerShell)

Prerequisites: Git, Node.js 22.12+ (a supported current LTS release recommended), npm, and MongoDB Community Server running locally or an Atlas database. Python is optional for the CRUD demo but required for local AI services.

### 1. Frontend

From the repository root:

```powershell
npm ci
Copy-Item .env.example .env.local
npm run dev
```

Open the URL printed by Vite. The example enables database mode.

### 2. Express and MongoDB

In a separate terminal from the repository root:

```powershell
cd express-backend
npm install
Copy-Item .env.example .env
npm start
```

The default URI is `mongodb://127.0.0.1:27017/unemployed_misfits`. For Atlas, replace `MONGODB_URI` in `express-backend/.env` with your own connection string. Never commit that file. Express binds to localhost on port 5001; keep this service local because it has no authentication.

### 3. Optional AI service

From the repository root in another terminal:

```powershell
py -m venv backend/.venv
.\backend\.venv\Scripts\python.exe -m pip install -r backend/requirements.txt
Copy-Item backend/.env.example backend/.env
```

Set your Gemini API key and any required Vertex configuration in `backend/.env`, then run:

```powershell
.\backend\.venv\Scripts\python.exe -m uvicorn main:app --app-dir backend --port 8000
```

AI requests require valid provider credentials. The database demonstration does not require the AI service.

## Application tracking REST API

Base URL: `http://127.0.0.1:5001/api/applications`

| Method | Path | Purpose | Mongoose operation |
| --- | --- | --- | --- |
| GET | `/` | List applications | `find()` |
| POST | `/` | Save or upsert a job | `findOneAndUpdate()` with `upsert: true` |
| PUT | `/:id` | Change status | `findOneAndUpdate()` |
| DELETE | `/:id` | Remove a job | `deleteOne()` |

The `id` parameter is the application/job ID, not MongoDB's `_id`. POST accepts `id`, `company`, `jobTitle`, `requiredSkills`, `matchScore`, `status` and optional job metadata. PUT accepts a JSON object with `status`. Allowed statuses: `interested`, `preparing`, `applied`, `interview`, `completed`.

## MongoDB

Default database: `unemployed_misfits`. Collection: `applications`.

Documents contain a unique job ID, company, job title, required skills, match score, status and optional location, job type, source, application URL, fit reason and update time. The schema validates required fields, score range and status values.

## Demonstrate CRUD

1. Start MongoDB, Express and Vite using the setup above.
2. Enter demo mode and open My Applications.
3. Click **Add sample application to MongoDB** (Create).
4. Refresh the page to retrieve the stored record (Read).
5. Change its status to Applied (Update).
6. Delete the sample record (Delete).
7. Use MongoDB Compass to inspect the collection and verify changes.

See [MERN_DEMO.md](MERN_DEMO.md) for the source-code walkthrough. Existing browser records are not automatically migrated. To return to browser-only tracking, remove `.env.local` or set `VITE_APPLICATION_DB=false`, then restart Vite.

## Checks and limitations

Run `npm run build` and `npm run lint` after installing frontend dependencies. The Express source can be syntax-checked with `node --check express-backend/server.js`. Live database connectivity and the complete build must be verified locally. The database integration is a single-user demonstration, not a production-ready authenticated service. The existing Vercel configuration deploys the original AI service, not the local Express service.

## Credits

Academic team project. Original repository: [Unemployed_Misfits](https://github.com/shashianand25/Unemployed_Misfits).
