import { Router } from 'express'
import { protect, allowRoles } from '../middleware/auth.js'
import { myClasses } from '../controllers/teacher.controller.js'

const router = Router()
router.use(protect, allowRoles('teacher'))
router.get('/classes', myClasses)

export default router
