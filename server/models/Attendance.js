import mongoose from 'mongoose'

const attendanceSchema = new mongoose.Schema({
  session: { type: mongoose.Schema.Types.ObjectId, ref: 'AttendanceSession', required: true },
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  checkedInAt: { type: Date, default: Date.now },
  location: {
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
    accuracyMeters: { type: Number }
  },
  locationDistanceMeters: { type: Number }
}, { timestamps: true })

attendanceSchema.index({ session: 1, student: 1 }, { unique: true })
export default mongoose.model('Attendance', attendanceSchema)
