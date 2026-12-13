# Local MERN demonstration (additional backend)

Existing Python AI APIs are unchanged. The Express service is a local, single-user demo; it has no authentication and must not be exposed publicly. Existing deployed website is not updated by this ZIP. No existing localStorage jobs are migrated automatically.

## Windows setup
1. Install Node.js compatible with the original Vite version and MongoDB Community Server (start its service), or use a MongoDB Atlas connection string.
2. In VS Code terminal at project root: `npm install`, then `Copy-Item .env.example .env.local` (PowerShell).
3. In a second terminal: `cd express-backend`, `npm install`, `Copy-Item .env.example .env`, then `npm start`. For Atlas edit MONGODB_URI in .env first. Never display credentials.
4. In root terminal: `npm run dev`. Open the URL printed by Vite. Enter demo mode and open My Applications.
5. For AI features locally, run the original Python backend separately on port 8000 following the local AI setup in README.md; AI keys are needed for live AI requests. The MongoDB demo does not require Python.

## Record the working CRUD demo
Click Add sample application to MongoDB (POST), refresh (GET), click Applied (PUT), click trash (DELETE). In MongoDB Compass connect to the same database, open unemployed_misfits > applications and refresh after each action. The sample is clearly labelled. If the backend fails the UI shows an error. Disable database mode by removing .env.local and restarting Vite to use original browser storage.

## Files to show
- src/App.tsx: React routing; src/store/useAppStore.tsx: Context, reducer, hooks and API dispatch.
- src/pages/ApplicationsPage.tsx: rendering, events, status controls.
- src/services/applicationApi.ts: fetch and JSON; vite.config.ts: local proxy.
- express-backend/server.js: Express JSON middleware, MongoDB connection.
- express-backend/routes/applicationRoutes.js: GET, POST (upsert by job ID), PUT and DELETE.
- express-backend/models/Application.js: Mongoose schema, applications collection.

## Narration
React renders the dashboard and manages shared state using Context and useReducer. React Router handles navigation. For application tracking, fetch sends HTTP requests to Express through the Vite proxy. Express routes use Mongoose to create or retrieve application documents, update their status and delete records. The React store reloads the records after successful changes. Python FastAPI remains responsible for AI services.

## Verification
Backend JavaScript syntax checked; dependency installation, frontend build and live database operations require testing on your machine. This local integration is not a production deployment.
