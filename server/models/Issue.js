import mongoose from 'mongoose'

const issueSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  category: {
    type: String,
    enum: ['pothole', 'streetlight', 'garbage', 'water', 'electricity', 'sewage', 'other'],
    required: true
  },
  photo: {
    type: String,
    default: null
  },
  photoPublicId: {
    type: String,
    default: null
  },
  location: {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    address: { type: String, default: '' }
  },
  status: {
    type: String,
    enum: ['pending', 'inprogress', 'resolved', 'rejected'],
    default: 'pending'
  },
  upvotes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  reportedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  adminNote: {
    type: String,
    default: ''
  }
}, { timestamps: true })

export default mongoose.model('Issue', issueSchema)