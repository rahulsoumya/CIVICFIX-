import express from 'express'
import {
  getAllIssues,
  getIssueById,
  reportIssue,
  upvoteIssue,
  updateIssueStatus,
  getLeaderboard
} from '../controllers/issueController.js'
import protect from '../middleware/authMiddleware.js'
import adminOnly from '../middleware/adminMiddleware.js'
import upload from '../middleware/upload.js'

const router = express.Router()

router.get('/', protect, getAllIssues)
router.get('/leaderboard', protect, getLeaderboard)
router.get('/:id', protect, getIssueById)
router.post('/', protect, upload.single('photo'), reportIssue)
router.patch('/:id/upvote', protect, upvoteIssue)
router.patch('/:id/status', protect, adminOnly, updateIssueStatus)

export default router