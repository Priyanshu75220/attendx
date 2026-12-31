import { Router } from 'express'
import { protect, allowRoles } from '../middleware/auth.js'
import { createSession, getQr, checkIn, listSessions } from '../controllers/attendance.controller.js'

const router = Router()
router.use(protect)
router.get('/sessions', listSessions)
router.post('/sessions', allowRoles('teacher', 'admin'), createSession)
router.get('/sessions/:sessionId/qr', allowRoles('teacher', 'admin'), getQr)
router.post('/check-in', allowRoles('student'), checkIn)
export default router
