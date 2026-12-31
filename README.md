# ApplyWise-JobTrack

ApplyWise helps job seekers organize applications, interviews, and follow-ups in one place. Sign in, record an application, update it as the hiring process moves forward, and use the dashboard to see upcoming interviews and follow-ups due today or earlier.

## Features

- User registration and login with hashed passwords and HttpOnly JWT cookies
- Owned application CRUD: company, role, location, URL, status, dates, and notes
- Embedded interview records and next-follow-up dates, editable with the application
- Search and status filters
- Dashboard status summary, next five upcoming interviews, and up to five due follow-ups
- Loading, empty, validation, error, unauthorized-access, and responsive layout states

## Technologies

- MongoDB and Mongoose
- Node.js and Express
- React and Vite
- Vitest, Supertest, and MongoDB Memory Server for isolated API tests

## Architecture

The Express server separates database configuration, Mongoose models, routes, controllers, input validators, authentication middleware, and central error handling. The React client uses API modules and an auth context, with pages for sign-in/registration, the dashboard, application list, and application form/details. Interview records are embedded in each job application. Every application query and mutation is scoped to the authenticated user's ID.

Main API routes:

- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- `GET/POST /api/applications`, `GET/PATCH/DELETE /api/applications/:id`
- Application listing supports `search` and `status` query parameters.

```
ApplyWise/
  client/src/
    api/
    components/
    context/
    pages/
  server/src/
    config/
    controllers/
    middleware/
    models/
    routes/
    test/
    validators/
```

## Setup

Requirements: Node.js/npm and a MongoDB server or connection string. From **PowerShell** in the repository root:

```powershell
npm install
Copy-Item .env.example .env
```

Edit `.env` and set `MONGODB_URI` to your MongoDB connection string and `SESSION_SECRET` to a long, random secret. The server reads this file from the repository root. Do not commit `.env`; `.env.example` lists the required variables.

## Run

From **PowerShell** in the repository root:

```powershell
npm run dev
```

Open `http://localhost:5173`. The Vite development server proxies `/api` requests to the Express API at `http://localhost:5000`.

## Screenshot or demo

No screenshot has been captured yet. Run the app using the steps above and register an account to see the dashboard, application list, and interview/follow-up sections.

## Test

From **PowerShell** in the repository root:

```powershell
npm test
```

The server tests use MongoDB Memory Server rather than the configured development database. They cover application create/list/read/update/delete, search and status filtering, account registration used by the API workflow, user isolation, unauthorized access, invalid input, and interview/follow-up data. The Vite production client build can be checked with `npm run build`.

## Manual checklist

- Register with valid and invalid values.
- Sign in with the correct and wrong password.
- Add, edit, filter, and delete an application.
- Add, edit, and remove interview entries; check upcoming interviews on the dashboard.
- Add follow-up dates in the past, today, and future; verify only due dates appear in the due section.
- Try an application page or API request while signed out.
- Try another user's application ID.
- Verify the loading, empty, and error states.

Automated server tests and the client production build were run during development. The browser checklist above still needs a manual pass.

## AI development experience

| What I asked Code0 to do | How it helped | What I verified | Outcome |
| --- | --- | --- | --- |
| Plan ApplyWise before implementation | Proposed MVP features, data collections, routes, pages, structure, and a time budget; waited for approval before coding | Reviewed and approved the plan | Work proceeded against a defined, small MVP |
| Continue the approved build in the selected ApplyWise checkout | Inspected the existing app, corrected interview form handlers that were out of scope, and added an API CRUD/filter workflow test | The AI ran the server tests and client build; I have not yet manually exercised the UI | Automated checks passed; the app is ready for my browser checklist |
| Complete interview/follow-up and UI states | Added dashboard agenda lists and responsive states, and surfaced authentication bootstrap failures instead of hiding them | The AI reran the server tests and Vite production build | Automated checks passed; manual browser verification remains |

## Known limitations

- No email reminders or calendar integration
- No OAuth or password recovery
- No file uploads
- No automated deployment configuration
- The dashboard shows only the next five upcoming interviews and up to five due follow-ups
- The app is intended for local development and small-scale use