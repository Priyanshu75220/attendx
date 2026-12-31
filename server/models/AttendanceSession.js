import mongoose from 'mongoose'

const attendanceSessionSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  class: { type: mongoose.Schema.Types.ObjectId, ref: 'Class', required: true },
  courseCode: { type: String, required: true, trim: true },
  teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  startsAt: { type: Date, required: true },
  endsAt: { type: Date, required: true },
  center: {
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
    radiusMeters: { type: Number, default: 150 }
  },
  active: { type: Boolean, default: true }
}, { timestamps: true })

attendanceSessionSchema.index({ class:  1, startsAt: -1 })
export default mongoose.model('AttendanceSession', attendanceSessionSchema)
