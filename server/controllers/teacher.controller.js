import Class from '../models/Class.js'

export async function myClasses(req, res) {
  try {
    const classes = await Class.find({ teacher: req.user._id, isActive: true })
      .select('name code department semester section isActive createdAt')
      .sort({ createdAt: -1 })
    return res.json({ classes, total: classes.length })
  } catch (error) {
    console.error('Teacher classes:', error.message)
    return res.status(500).json({ message: 'Could not load your classes' })
  }
}
