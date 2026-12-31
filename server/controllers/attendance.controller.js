import QRCode from 'qrcode'
import AttendanceSession from '../models/AttendanceSession.js'
import Attendance from '../models/Attendance.js'
import { createQrToken, verifyQrToken } from '../utils/qrToken.js'
import { distanceInMeters } from '../utils/distance.js'

export async function createSession(req, res) {
  try {
    const { title, courseCode, startsAt, endsAt, latitude, longitude, radiusMeters = 150 } = req.body
    if (!title || !courseCode || !startsAt || !endsAt || !Number.isFinite(latitude) || !Number.isFinite(longitude)) {
      return res.status(400).json({ message: 'Session details and campus coordinates are required' })
    }
    const session = await AttendanceSession.create({
      title, courseCode, teacher: req.user._id, startsAt, endsAt,
      center: { latitude, longitude, radiusMeters: Math.max(30, Math.min(500, Number(radiusMeters) || 150)) }
    })
    res.status(201).json({ session })
  } catch { res.status(500).json({ message: 'Could not create session' }) }
}

export async function getQr(req, res) {
  const session = await AttendanceSession.findById(req.params.sessionId)
  if (!session) return res.status(404).json({ message: 'Session not found' })
  if (String(session.teacher) !== String(req.user._id) && req.user.role !== 'admin') return res.status(403).json({ message: 'Not allowed' })
  const now = new Date()
  if (!session.active || now < session.startsAt || now > session.endsAt) return res.status(409).json({ message: 'Session is not active' })
  const { token, expiresIn } = createQrToken(session._id)
  const dataUrl = await QRCode.toDataURL(token, { width: 320, margin: 2 })
  res.json({ token, dataUrl, expiresIn })
}

export async function checkIn(req, res) {
  try {
    const { sessionId, token, latitude, longitude, accuracyMeters } = req.body
    if (!sessionId || !token || !Number.isFinite(latitude) || !Number.isFinite(longitude)) return res.status(400).json({ message: 'Session, QR token and location are required' })
    if (req.user.role !== 'student') return res.status(403).json({ message: 'Only student accounts can check in' })
    if (!verifyQrToken(token, sessionId)) return res.status(400).json({ message: 'QR code expired or invalid' })
    const session = await AttendanceSession.findById(sessionId)
    const now = new Date()
    if (!session || !session.active || now < session.startsAt || now > session.endsAt) return res.status(409).json({ message: 'No active attendance session' })
    const distance = distanceInMeters(session.center, { latitude, longitude })
    if (distance > session.center.radiusMeters) return res.status(403).json({ message: 'You are outside the allowed campus radius', distanceMeters: Math.round(distance) })
    try {
      const record = await Attendance.create({
        session: session._id, student: req.user._id,
        location: { latitude, longitude, accuracyMeters: Number.isFinite(accuracyMeters) ? accuracyMeters : undefined },
        locationDistanceMeters: Math.round(distance)
      })
      req.app.get('io')?.to(session.id).emit('attendance:checked-in', { studentId: req.user._id, attendanceId: record._id })
      return res.status(201).json({ message: 'Attendance marked successfully', attendance: record })
    } catch (error) {
      if (error.code === 11000) return res.status(409).json({ message: 'Attendance already marked for this session' })
      throw error
    }
  } catch { return res.status(500).json({ message: 'Could not mark attendance' }) }
}

export async function listSessions(_req, res) {
  const sessions = await AttendanceSession.find({ active: true, endsAt: { $gte: new Date() } }).select('-center').sort({ startsAt: 1 })
  res.json({ sessions })
}
