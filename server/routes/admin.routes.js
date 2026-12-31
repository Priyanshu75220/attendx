import { Router } from 'express'
import { protect, allowRoles } from '../middleware/auth.js'
import { listUsers, createUser, listClasses, createClass, deleteClass } from '../controllers/admin.controller.js'

const router = Router()
router.use(protect, allowRoles('admin'))
router.get('/users', listUsers)
router.post('/users', createUser)
router.get('/classes', listClasses)
router.post('/classes', createClass)
router.delete('/classes/:id', deleteClass)

export default router
