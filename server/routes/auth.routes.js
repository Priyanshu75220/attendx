import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import { login, register, me } from '../controllers/auth.controller.js'
import { protect } from '../middleware/auth.js'

const router = Router()
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: true, legacyHeaders: false })
router.post('/register', authLimiter, register)
router.post('/login', authLimiter, login)
router.get('/me', protect, me)
export default router
