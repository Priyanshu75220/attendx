import bcrypt from 'bcryptjs'
import User from '../models/User.js'
import Class from '../models/Class.js'

const publicUser = user => ({
  id: user._id, name: user.name, email: user.email, role: user.role,
  studentId: user.studentId, department: user.department
})

export async function listUsers(req, res) {
  try {
    const { role, search } = req.query
    const filter = {}
    if (['student', 'teacher', 'admin'].includes(role)) filter.role = role
    if (search?.trim()) {
      const term = search.trim()
      filter.$or = [
        { name: { $regex: term, $options: 'i' } },
        { email: { $regex: term, $options: 'i' } },
        { studentId: { $regex: term, $options: 'i' } }
      ]
    }
    const users = await User.find(filter).select('-password').sort({ createdAt: -1 }).limit(250)
    return res.json({ users: users.map(publicUser), total: users.length })
  } catch (error) {
    console.error('Admin list users:', error.message)
    return res.status(500).json({ message: 'Could not load users' })
  }
}

export async function createUser(req, res) {
  try {
    const { name, email, password, role, studentId, department } = req.body
    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({ message: 'Name, email and password are required' })
    }
    if (password.length < 8) return res.status(400).json({ message: 'Password must be at least 8 characters' })
    if (!['student', 'teacher'].includes(role)) {
      return res.status(400).json({ message: 'Admin can create student or teacher accounts only' })
    }
    const normalizedEmail = String(email).toLowerCase().trim()
    const user = await User.create({
      name: name.trim(), email: normalizedEmail,
      password: await bcrypt.hash(password, 12), role,
      studentId: studentId?.trim(), department: department?.trim()
    })
    return res.status(201).json({ user: publicUser(user) })
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'This email is already registered' })
    console.error('Admin create user:', error.message)
    return res.status(500).json({ message: 'Could not create account' })
  }
}

export async function listClasses(_req, res) {
  try {
    const classes = await Class.find().populate('teacher', 'name email').sort({ createdAt: -1 }).limit(250)
    return res.json({ classes, total: classes.length })
  } catch (error) {
    console.error('Admin list classes:', error.message)
    return res.status(500).json({ message: 'Could not load classes' })
  }
}

export async function createClass(req, res) {
  try {
    const { name, code, department, semester, section, teacherId } = req.body
    if (!name?.trim() || !code?.trim() || !department?.trim() || !Number.isInteger(Number(semester))) {
      return res.status(400).json({ message: 'Name, code, department and semester are required' })
    }
    let teacher = null
    if (teacherId) {
      teacher = await User.findOne({ _id: teacherId, role: 'teacher' })
      if (!teacher) return res.status(400).json({ message: 'Selected teacher account was not found' })
    }
    const created = await Class.create({
      name: name.trim(), code: code.trim().toUpperCase(), department: department.trim(),
      semester: Number(semester), section: section?.trim() || '', teacher: teacher?._id || null
    })
    const populated = await created.populate('teacher', 'name email')
    return res.status(201).json({ class: populated })
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'A class with this code already exists' })
    console.error('Admin create class:', error.message)
    return res.status(500).json({ message: 'Could not create class' })
  }
}

export async function deleteClass(req, res) {
  try {
    const deleted = await Class.findByIdAndDelete(req.params.id)
    if (!deleted) return res.status(404).json({ message: 'Class not found' })
    return res.json({ message: 'Class deleted' })
  } catch {
    return res.status(400).json({ message: 'Invalid class ID' })
  }
}
