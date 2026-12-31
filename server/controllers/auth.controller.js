import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import User from '../models/User.js'

const publicUser = user => ({ id: user._id, name: user.name, email: user.email, role: user.role, studentId: user.studentId, department: user.department })
const signToken = user => {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) throw new Error('JWT_SECRET must contain at least 32 characters')
  return jwt.sign({ sub: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1d' })
}

export async function register(req, res) {
  try {
    const { name, email, password, role = 'student', studentId, department } = req.body
    if (!name?.trim() || !email?.trim() || !password) return res.status(400).json({ message: 'Name, email and password are required' })
    if (password.length < 8) return res.status(400).json({ message: 'Password must be at least 8 characters' })
    if (role !== 'student') return res.status(403).json({ message: 'Teacher and Admin accounts must be created by an administrator' })
    const normalizedEmail = email.toLowerCase().trim()
    if (await User.findOne({ email: normalizedEmail })) return res.status(409).json({ message: 'This email is already registered' })
    const user = await User.create({ name: name.trim(), email: normalizedEmail, password: await bcrypt.hash(password, 12), role: 'student', studentId: studentId?.trim(), department: department?.trim() })
    return res.status(201).json({ token: signToken(user), user: publicUser(user) })
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'This email is already registered' })
    console.error('Registration error:', error.message)
    return res.status(500).json({ message: 'Could not create account' })
  }
}

export async function login(req, res) {
  try {
    const { email, password, role } = req.body
    if (!email || !password) return res.status(400).json({ message: 'Email and password are required' })
    const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select('+password')
    if (!user || !(await bcrypt.compare(password, user.password))) return res.status(401).json({ message: 'Invalid email or password' })
    if (role && user.role !== role) return res.status(403).json({ message: 'Please select the correct account type' })
    return res.json({ token: signToken(user), user: publicUser(user) })
  } catch (error) {
    console.error('Login error:', error.message)
    return res.status(500).json({ message: 'Sign-in failed' })
  }
}

export async function me(req, res) {
  return res.json({ user: publicUser(req.user) })
}
