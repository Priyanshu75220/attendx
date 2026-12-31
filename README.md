# AttendX

Full-stack college attendance management system.

## Features
- Role-based Admin, Teacher, and Student access
- Teacher class assignment and assigned-class dashboard
- Server-generated QR payloads with short-lived rotating tokens
- Student camera scanning and browser geolocation check-in
- Campus radius checks, active-session validation, and duplicate-scan prevention
- Socket.IO attendance event emission for live updates

## Stack
React + Vite, Node.js + Express, MongoDB + Mongoose, JWT, bcrypt, Socket.IO.

## Security note
QR tokens are generated and validated on the server and expire quickly. Browser geolocation is a supporting signal, not proof of physical presence and may be spoofed.


## Backend setup

1. Copy `server/.env.example` to `server/.env`.
2. Set `MONGO_URI`, a random `JWT_SECRET` (at least 32 characters), and a separate random `QR_SECRET`.
3. Set `CAMPUS_LAT` and `CAMPUS_LNG` to your campus coordinates (decimal degrees), and optionally `CAMPUS_RADIUS_METERS` (default 150). Session creation is disabled until valid coordinates are configured.
4. Optionally set `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` (at least 12 characters) before the first database startup. The server creates one initial admin only when no admin account exists. Existing admin accounts are never overwritten.
5. Run `npm install` and `npm run dev` inside `server`.
6. In `client`, run `npm install` (to install the camera QR scanner) and `npm run dev`.

Never commit `server/.env` or share the bootstrap admin password.

## Admin API (JWT required)

All routes below require an authenticated admin bearer token.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/admin/users` | List users; optional `?role=student` or `?search=name` |
| POST | `/api/admin/users` | Create a student or teacher |
| GET | `/api/admin/classes` | List classes |
| POST | `/api/admin/classes` | Create a class |
| DELETE | `/api/admin/classes/:id` | Delete a class |

Create-user JSON: `{ "name": "Faculty Name", "email": "faculty@example.com", "password": "minimum8chars", "role": "teacher", "department": "CSE" }`

Create-class JSON: `{ "name": "Data Structures", "code": "CSE-28-DSA", "department": "CSE", "semester": 3, "section": "CSE-28", "teacherId": "optional-user-id" }`

Public registration remains student-only. Admin creation of teacher/student accounts is restricted to the admin API.


## Dynamic attendance flow

- A teacher starts a session only for a class assigned to their account.
- The backend creates a QR payload containing a signed token bound to that session; token expiry is controlled by `QR_TTL_SECONDS` (10–30 seconds, default 20).
- The teacher dashboard refreshes the displayed QR before the token expires.
- A student scans the QR with the device camera, then the browser requests location permission and posts the check-in.
- The server validates token signature/expiry, session window, campus radius, and the unique session/student attendance index.
- Camera access requires localhost or HTTPS. Location permission must be enabled.

### Attendance API

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/teacher/classes` | List classes assigned to the signed-in teacher |
| GET | `/api/attendance/sessions` | List current/upcoming sessions (teacher sees own sessions) |
| POST | `/api/attendance/sessions` | Start a session for an assigned class |
| GET | `/api/attendance/sessions/:sessionId/qr` | Generate the current short-lived QR (teacher/admin) |
| POST | `/api/attendance/check-in` | Student QR and location check-in |
