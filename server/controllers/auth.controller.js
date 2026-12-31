import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import User from '../models/User.js'

const signToken = user => jwt.sign({ sub: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1d' })

export async function register(req, res) {
  try {
    const { name, email, password, role = 'student', studentId, department } = req.body
    if (!name || !email || !password) return res.status(400).json({ message: 'Name, email and password are required' })
    if (password.length < 8) return res.status(400).json({ message: 'Password must be at least 8 characters' })
    // Public registration is deliberately restricted to student accounts.
    if (role !== 'student') return res.status(403).json({ message: 'Admin and teacher accounts must be provisioned by an administrator' })
    const normalizedEmail = email.toLowerCase().trim()
    if (await User.findOne({ email: normalizedEmail })) return res.status(409).json({ message: 'Email is already registered' })
    const user = await User.create({ name, email: normalizedEmail, password: await bcrypt.hash(password, 12), role, studentId, department })
    return res.status(201).json({ token: signToken(user), user: { id: user._id, name: user.name, email: user.email, role: user.role } })
  } catch (error) { return res.status(500).json({ message: 'Could not create account' }) }
}

export async function login(req, res) {
  try {
    const { email, password, role } = req.body
    const user = await User.findOne({ email: String(email || '').toLowerCase().trim() }).select('+password')
    if (!user || !(await bcrypt.compare(password || '', user.password))) return res.status(401).json({ message: 'Invalid email or password' })
    if (role && user.role !== role) return res.status(403).json({ message: 'Please select the correct account type' })
    return res.json({ token: signToken(user), user: { id: user._id, name: user.name, email: user.email, role: user.role } })
  } catch { return res.status(500).json({ message: 'Sign-in failed' }) }
}
