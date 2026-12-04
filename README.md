# Gradify Classroom

Classroom app for accounts, classes, announcements, assignments, materials, and an admin dashboard.

- Frontend: React and Vite
- Backend: Node.js and Express
- Database: MySQL

## Setup

1. Create a MySQL database named `gradify_classroom`.
2. Import the schema:

```bash
mysql -u root -p gradify_classroom < Backend/db.sql
```

3. Configure the API:

```bash
cd Backend
copy .env.example .env
```

Set `DB_USER`, `DB_PASSWORD`, `DB_NAME`, and `JWT_SECRET` in `Backend/.env`.

4. Install dependencies and apply schema updates for existing databases:

```bash
npm install
npm run migrate
```

5. Configure the frontend:

```bash
cd ../frontend
copy .env.example .env
npm install
```

`frontend/.env` should contain:

```
VITE_API_URL=http://localhost:5000
```

## Run

From `Backend`:

```bash
npm run dev
```

From `frontend`:

```bash
npm run dev
```

Open `http://localhost:5173`. The API listens on port `5000`.

## Roles

Signup supports Student, Instructor, and Supervisor. Admin accounts are created from the admin dashboard. Instructors and supervisors can create classes, assignments, quizzes, questions, materials, and topics. Students join with an invite code, submit work, and view grades.

## Scripts

| Location | Command | Purpose |
| --- | --- | --- |
| Backend | `npm run dev` | Start the API with nodemon |
| Backend | `npm start` | Start the API |
| Backend | `npm run migrate` | Add missing columns and tables |
| frontend | `npm run dev` | Start Vite |
| frontend | `npm run build` | Production build |
