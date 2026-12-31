import QRCode from 'qrcode'
import mongoose from 'mongoose'
import AttendanceSession from '../models/AttendanceSession.js'
import Attendance from '../models/Attendance.js'
import Class from '../models/Class.js'
import { createQrToken, verifyQrToken } from '../utils/qrToken.js'
import { distanceInMeters } from '../utils/distance.js'

const validCoordinates = (latitude, longitude) =>
  Number.isFinite(latitude) && Number.isFinite(longitude) &&
  latitude >= -90 && latitude <= 90 && longitude >= -180 && longitude <= 180

export async function createSession(req, res) {
  try {
    const { classId, title, startsAt, endsAt } = req.body
    if (!mongoose.isValidObjectId(classId) || !title?.trim()) {
      return res.status(400).json({ message: 'Select a class and enter a session title' })
    }

    const assignedClass = await Class.findOne({ _id: classId, isActive: true })
    if (!assignedClass) return res.status(404).json({ message: 'Active class not found' })
    if (req.user.role === 'teacher' && String(assignedClass.teacher) !== String(req.user._id)) {
      return res.status(403).json({ message: 'You can only start sessions for your assigned classes' })
    }

    const latitude = process.env.CAMPUS_LAT?.trim() ? Number(process.env.CAMPUS_LAT) : NaN
    const longitude = process.env.CAMPUS_LNG?.trim() ? Number(process.env.CAMPUS_LNG) : NaN
    if (!validCoordinates(latitude, longitude)) {
      return res.status(503).json({ message: 'Campus location is not configured. Set CAMPUS_LAT and CAMPUS_LNG in server/.env' })
    }

    const start = startsAt ? new Date(startsAt) : new Date()
    const end = endsAt ? new Date(endsAt) : new Date(Date.now() + 60 * 60 * 1000)
    if (!Number.isFinite(start.getTime()) || !Number.isFinite(end.getTime()) || end <= start || end <= new Date()) {
      return res.status(400).json({ message: 'Session end time must be after the current time and start time' })
    }

    const session = await AttendanceSession.create({
      title: title.trim(),
      class: assignedClass._id,
      courseCode: assignedClass.code,
      teacher: req.user._id,
      startsAt: start,
      endsAt: end,
      center: {
        latitude,
        longitude,
        radiusMeters: Math.max(30, Math.min(1000, Number(process.env.CAMPUS_RADIUS_METERS) || 150))
      }
    })
    return res.status(201).json({ session })
  } catch (error) {
    console.error('Create attendance session:', error.message)
    return res.status(500).json({ message: 'Could not create attendance session' })
  }
}

export async function getQr(req, res) {
  try {
    const session = await AttendanceSession.findById(req.params.sessionId)
    if (!session) return res.status(404).json({ message: 'Session not found' })
    if (String(session.teacher) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not allowed to display this session QR' })
    }
    const now = new Date()
    if (!session.active || now < session.startsAt || now > session.endsAt) {
      return res.status(409).json({ message: 'Session is not currently active' })
    }
    const { token, expiresIn } = createQrToken(session._id)
    const qrPayload = JSON.stringify({ sessionId: String(session._id), token })
    const dataUrl = await QRCode.toDataURL(qrPayload, { width: 320, margin: 2, errorCorrectionLevel: 'M' })
    return res.json({ token, dataUrl, expiresIn, sessionId: String(session._id) })
  } catch (error) {
    console.error('Generate attendance QR:', error.message)
    return res.status(500).json({ message: 'Could not generate QR code' })
  }
}

export async function checkIn(req, res) {
  try {
    const { sessionId, token, latitude, longitude, accuracyMeters } = req.body
    if (!mongoose.isValidObjectId(sessionId) || !token || !validCoordinates(latitude, longitude)) {
      return res.status(400).json({ message: 'A valid session, QR token and device location are required' })
    }
    if (accuracyMeters !== undefined && (!Number.isFinite(accuracyMeters) || accuracyMeters < 0)) {
      return res.status(400).json({ message: 'Invalid location accuracy value' })
    }
    if (!verifyQrToken(token, sessionId)) return res.status(400).json({ message: 'QR code expired or invalid. Scan the latest QR.' })

    const session = await AttendanceSession.findById(sessionId)
    const now = new Date()
    if (!session || !session.active || now < session.startsAt || now > session.endsAt) {
      return res.status(409).json({ message: 'No active attendance session' })
    }

    const distance = distanceInMeters(session.center, { latitude, longitude })
    if (distance > session.center.radiusMeters) {
      return res.status(403).json({
        message: 'You are outside the allowed campus radius',
        distanceMeters: Math.round(distance)
      })
    }

    try {
      const record = await Attendance.create({
        session: session._id,
        student: req.user._id,
        location: { latitude, longitude, accuracyMeters },
        locationDistanceMeters: Math.round(distance)
      })
      req.app.get('io')?.to(String(session._id)).emit('attendance:checked-in', {
        studentId: String(req.user._id),
        attendanceId: String(record._id)
      })
      return res.status(201).json({ message: 'Attendance marked successfully', attendance: record })
    } catch (error) {
      if (error.code === 11000) return res.status(409).json({ message: 'Attendance already marked for this session' })
      throw error
    }
  } catch (error) {
    console.error('Attendance check-in:', error.message)
    return res.status(500).json({ message: 'Could not mark attendance' })
  }
}

export async function listSessions(req, res) {
  try {
    const now = new Date()
    const filter = { active: true, endsAt: { $gte: now } }
    if (req.user.role === 'teacher') filter.teacher = req.user._id
    const sessions = await AttendanceSession.find(filter)
      .select('title class courseCode teacher startsAt endsAt active')
      .populate('class', 'name code department semester section')
      .sort({ startsAt: 1 })
      .limit(100)
    return res.json({ sessions })
  } catch (error) {
    console.error('List attendance sessions:', error.message)
    return res.status(500).json({ message: 'Could not load attendance sessions' })
  }
}
