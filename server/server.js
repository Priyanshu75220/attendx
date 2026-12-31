import 'dotenv/config'
import http from 'node:http'
import express from 'express'
import cors from 'cors'
import mongoose from 'mongoose'
import { Server } from 'socket.io'
import authRoutes from './routes/auth.routes.js'
import attendanceRoutes from './routes/attendance.routes.js'

const app = express()
const server = http.createServer(app)
const io = new Server(server, { cors: { origin: process.env.CLIENT_URL || 'http://localhost:5173' } })

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }))
app.use(express.json({ limit: '20kb' }))
app.get('/api/health', (_req, res) => res.json({ status: 'ok', service: 'AttendX API' }))
app.use('/api/auth', authRoutes)
app.use('/api/attendance', attendanceRoutes)

io.on('connection', socket => socket.emit('connected', { message: 'AttendX live connection ready' }))
app.set('io', io)

const port = process.env.PORT || 5000
if (process.env.MONGO_URI) {
  mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('MongoDB connected'))
    .catch(error => console.error('MongoDB connection failed:', error.message))
}
server.listen(port, () => console.log(`AttendX API listening on ${port}`))
