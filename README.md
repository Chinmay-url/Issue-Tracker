# Issue Tracker

Simple MERN issue tracker for creating, triaging, and tracking issues by status and priority.

## Features
- Create, read, update, delete issues
- Filter by status/priority and search by title
- Status stats summary
- Server-side validation and centralized error handling
- API tests with Jest + Supertest + in-memory MongoDB

## Tech Stack
- Frontend: React (Vite), plain CSS
- Backend: Node.js, Express
- Database: MongoDB, Mongoose
- Tests: Jest, Supertest, mongodb-memory-server

## Project Structure
```
issue-tracker/
  package.json             # root scripts (runs both)
  .gitignore
  README.md
  server/
    .env.example
    package.json
    src/
      config/db.js         # MongoDB connection (+ in-memory fallback)
      controllers/issueController.js
      middleware/          # asyncHandler, validateId, errorHandler
      models/Issue.js
      routes/issueRoutes.js
      app.js
      server.js
    tests/issues.test.js
  client/
    package.json
    vite.config.js
    index.html
    src/
      api.js
      App.jsx
      App.css
      main.jsx
      components/
        IssueForm.jsx
        IssueList.jsx
```

## Setup
Prereqs: **Node.js 18+**. MongoDB not required (auto-falls back to in-memory DB for easy local/demo use; data resets on stop). For persistent data, set `MONGO_URI` in `server/.env` to a local/Atlas MongoDB.

```bash
npm run setup
```
(Installs all dependencies and creates `server/.env` automatically.)

## Run
```bash
npm run dev
```
- Frontend: http://localhost:5173
- Backend:  http://localhost:5000/api/health

## Test
```bash
npm test
```

## API
- `GET /api/health`
- `GET /api/issues?status=&priority=&q=`
- `GET /api/issues/stats`
- `GET /api/issues/:id`
- `POST /api/issues`
- `PUT /api/issues/:id`
- `DELETE /api/issues/:id`

## Known Limitations
- No authentication (single-user demo)
- No pagination (fine for small datasets)
- No automated frontend tests
- In-memory DB mode is non-persistent (by design for easy setup)

## Code0 Experience
1. Understanding the code
can you walk me through the folder structure
and explain how the frontend talks to the backend?

2. Component development
I need a React component for a form to create and edit issues.
fields: title, description, assignee, priority, status.
show an error message if the title is too short

3. Testing
write jest and supertest tests for my issues API.
cover create, update, delete and invalid input



## Screenshots / Demo
1. Understanding the code
![alt text](image.png)

2. Component development
![alt text](image-1.png)

3. Testing
![alt text](image-2.png)

![alt text](image-3.png)

