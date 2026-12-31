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
