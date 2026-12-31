import 'dotenv/config'
import http from 'node:http'
import express from 'express'
import cors from 'cors'
import mongoose from 'mongoose'
import { Server } from 'socket.io'
import authRoutes from './routes/auth.routes.js'
import attendanceRoutes from './routes/attendance.routes.js'
import adminRoutes from './routes/admin.routes.js'
import teacherRoutes from './routes/teacher.routes.js'
import { bootstrapAdmin } from './config/bootstrapAdmin.js'

const app = express()
const server = http.createServer(app)
const allowedOrigin = process.env.CLIENT_URL || 'http://localhost:5173'
const io = new Server(server, { cors: { origin: allowedOrigin } })

app.use(cors({ origin: allowedOrigin }))
app.use(express.json({ limit: '20kb' }))
app.get('/api/health', (_req, res) => res.json({ status: 'ok', service: 'AttendX API' }))
app.use('/api/auth', authRoutes)
app.use('/api/attendance', attendanceRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/teacher', teacherRoutes)

io.on('connection', socket => socket.emit('connected', { message: 'AttendX live connection ready' }))
app.set('io', io)

const port = process.env.PORT || 5000
async function start() {
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is required')
  await mongoose.connect(process.env.MONGO_URI)
  console.log('MongoDB connected')
  await bootstrapAdmin()
  server.listen(port, () => console.log(`AttendX API listening on ${port}`))
}

start().catch(error => {
  console.error('AttendX startup failed:', error.message)
  process.exit(1)
})
