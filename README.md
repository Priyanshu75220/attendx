# AttendX

Full-stack college attendance management system.

## Features planned
- Role-based Admin, Teacher, and Student access
- Server-generated rotating QR attendance tokens
- GPS radius checks as a supporting presence signal
- Active-session validation and duplicate-scan prevention
- Live attendance updates with Socket.IO

## Stack
React + Vite, Node.js + Express, MongoDB + Mongoose, JWT, bcrypt, Socket.IO.

## Security note
QR tokens are generated and validated on the server and expire quickly. Browser geolocation is a supporting signal, not proof of physical presence and may be spoofed.


## Backend setup

1. Copy `server/.env.example` to `server/.env`.
2. Set `MONGO_URI`, a random `JWT_SECRET` (at least 32 characters), and a separate random `QR_SECRET`.
3. Optionally set `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` (at least 12 characters) before the first database startup. The server creates one initial admin only when no admin account exists. Existing admin accounts are never overwritten.
4. Run `npm install` and `npm run dev` inside `server`.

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
