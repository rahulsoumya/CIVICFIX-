import mongoose from 'mongoose'

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },
  password: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ['citizen', 'admin'],
    default: 'citizen'
  },
  photo: {
    type: String,
    default: null
  },
  points: {
    type: Number,
    default: 0
  },
  badge: {
    type: String,
    default: '🌱 Newcomer'
  },
  totalReports: {
    type: Number,
    default: 0
  },
  resolvedReports: {
    type: Number,
    default: 0
  }
}, { timestamps: true })

export default mongoose.model('User', userSchema)