import bcrypt from 'bcryptjs'
import User from '../models/User.js'

export async function bootstrapAdmin() {
  const { ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME = 'AttendX Administrator' } = process.env
  if (!ADMIN_EMAIL && !ADMIN_PASSWORD) {
    console.log('Admin bootstrap skipped (ADMIN_EMAIL / ADMIN_PASSWORD not configured)')
    return
  }
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 12) {
    throw new Error('Set both ADMIN_EMAIL and ADMIN_PASSWORD (minimum 12 characters)')
  }

  const email = ADMIN_EMAIL.toLowerCase().trim()
  const existingAdmin = await User.findOne({ role: 'admin' })
  if (existingAdmin) {
    console.log('Admin account already exists; bootstrap made no changes')
    return
  }
  const existingEmail = await User.findOne({ email })
  if (existingEmail) throw new Error('ADMIN_EMAIL is already used by a non-admin account')

  await User.create({
    name: ADMIN_NAME.trim(), email,
    password: await bcrypt.hash(ADMIN_PASSWORD, 12),
    role: 'admin'
  })
  console.log('Initial AttendX admin account created')
}
