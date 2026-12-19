# ApplyTrail - Job Application Tracker (MERN)

ApplyTrail helps students and job seekers keep track of every application in one place: where they applied, which stage they are at, and when to follow up. It replaces scattered spreadsheets and email searches.

## Features
- Add, edit and delete job applications
- Five stages: Wishlist, Applied, Interview, Offer, Rejected (change a stage straight from the card)
- Filter by stage and search by company or role
- Live counts per stage
- Follow-up dates, with overdue follow-ups highlighted
- Validation on both client and server, with clear error messages
- API tests (Jest + Supertest) against an in-memory MongoDB

## Technologies
MongoDB + Mongoose, Express.js, React 18 (Vite), Node.js, express-validator, Jest, Supertest.

## Architecture
```
applytrail/
  server/
    src/
      config/db.js              MongoDB connection
      models/Application.js     Mongoose schema
      routes/                   URL -> controller mapping
      controllers/              request handling logic
      middleware/               validation + error handling
      app.js / server.js        Express app / entry point
    tests/                      API tests
  client/
    src/
      api.js                    fetch wrapper for the API
      App.jsx                   state and data loading
      components/               StatsBar, ApplicationForm, ApplicationList
```
Flow: React component -> `api.js` -> Express route -> validation middleware -> controller -> Mongoose -> MongoDB. Errors go through one central error handler.

### API
| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/applications?status=&q= | List, filter, search |
| GET | /api/applications/stats | Count per status |
| GET | /api/applications/:id | One application |
| POST | /api/applications | Create |
| PUT | /api/applications/:id | Update |
| DELETE | /api/applications/:id | Delete |

## Setup
Requirements: Node.js 18+, and MongoDB running locally or a MongoDB Atlas connection string.

```bash
git clone <your-repo-url>
cd applytrail

# backend
cd server
npm install
cp .env.example .env      # edit MONGO_URI if needed
npm run dev               # http://localhost:5000

# frontend (new terminal)
cd client
npm install
npm run dev               # http://localhost:5173
```

## Run tests
```bash
cd server
npm test
```
The first run downloads a MongoDB binary for the in-memory test database.

## Screenshots
_Add screenshots or a short screen recording here (dashboard, add form, validation error, filtered list)._

## AI development experience (Code0)
_Write this section from your real usage. Template:_

1. **Task:** e.g. designing the Mongoose schema and validation rules
   - What I asked Code0:
   - How it helped:
   - What I verified myself:
   - Outcome:
2. **Task:** e.g. writing the Express controllers
3. **Task:** e.g. building the React form component
4. **Task:** e.g. debugging an issue (describe the actual bug)
5. **Task:** e.g. writing API tests

## Known limitations
- No user accounts: all data is shared in one collection
- No pagination (fine for a personal tracker, not for thousands of records)
- Search uses a regex, not a text index
- No frontend automated tests
