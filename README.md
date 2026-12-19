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
### Main page
![Main page](Screenshots/home.png)

### Validation errors
![Validation errors](Screenshots/validation.png)

### Priority field
![Priority field](Screenshots/Priority.png)

### Applied application
![Applied application](Screenshots/Applied.png)

### Code0 in use
![Code0](Screenshots/code0.png)
## AI development experience (Code0)

I used the Code0 VS Code extension (OpenRouter, free "Auto" model, "asks first" permission mode) for three tasks. I reviewed each change before allowing it, and I kept my `.env` file out of reach of the tool.

### 1. Understanding the codebase
- **What I asked Code0:** To explain the project structure and trace what happens when the "Add application" form is submitted, from the React component to MongoDB and back.
- **How it helped:** It gave a step-by-step flow (form validation, `App.save`, `api.create`, Express middleware, controller, Mongoose, response and list refresh) and listed where errors can appear. Its first attempt tried to search my whole home folder; Code0 flagged this as risky, I denied it, and I re-asked with the search limited to the project folder and a rule not to open `.env` files.
- **What I verified myself:** I opened `ApplicationForm.jsx`, `App.jsx`, `api.js`, the routes file and the controller and confirmed each step exists in the code. 
- **Outcome:** I can explain the full request flow in my own words.

### 2. Adding a "priority" feature across the stack
- **What I asked Code0:** To add a `priority` field (Low, Medium, High, default Medium) to the model, validation, form and card, working only inside the project folder.
- **How it helped:** It edited the Mongoose model, the express-validator rules, the React form (dropdown), the card display and the CSS. It also noticed on its own that the `pick()` whitelist in the controller had to allow the new field, otherwise the API would silently drop it. It ran the tests and the client build itself.
- **What I verified myself:** I approved each diff before it was applied. In the browser I confirmed the dropdown appears, existing applications show "Priority: Medium", and editing one to High shows "Priority: High". I sent an invalid value with curl (`"priority":"Urgent"`) and got a 400 response: "Priority must be Low, Medium, or High".
- **Outcome:** The feature works end to end, and the original tests still passed.

### 3. Writing API tests
- **What I asked Code0:** To add three tests for the priority field (default is Medium, an invalid value returns 400, updating to High works), changing only the test file.
- **How it helped:** It wrote the tests in the existing Jest and Supertest style.
- **What I verified myself:** I ran `npm test` myself and all 14 tests passed (11 original plus 3 new). 
- **Outcome:** The priority feature now has automated test coverage.

## Known limitations
- No user accounts: all data is shared in one collection
- No pagination (fine for a personal tracker, not for thousands of records)
- Search uses a regex, not a text index
- No frontend automated tests
