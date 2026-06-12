import Issue from '../models/Issue.js'
import User from '../models/User.js'
import cloudinary from '../config/cloudinary.js'

// GET all issues
export const getAllIssues = async (req, res) => {
  try {
    const { category, status } = req.query
    const filter = {}
    if (category) filter.category = category
    if (status) filter.status = status
    const issues = await Issue.find(filter)
      .populate('reportedBy', 'name photo badge')
      .sort({ createdAt: -1 })
    res.status(200).json(issues)
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message })
  }
}

// GET single issue
export const getIssueById = async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id)
      .populate('reportedBy', 'name photo badge')
    if (!issue) {
      return res.status(404).json({ message: 'Issue not found' })
    }
    res.status(200).json(issue)
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message })
  }
}

// POST report issue
export const reportIssue = async (req, res) => {
  try {
    const { title, description, category, lat, lng, address } = req.body

    let photo = null
    let photoPublicId = null

    if (req.file) {
      const result = await cloudinary.uploader.upload(req.file.path, {
        folder: 'civicfix/issues'
      })
      photo = result.secure_url
      photoPublicId = result.public_id
    }

    const issue = await Issue.create({
      title,
      description,
      category,
      photo,
      photoPublicId,
      location: { lat, lng, address },
      reportedBy: req.user.id
    })

    // add points to user
    await User.findByIdAndUpdate(req.user.id, {
      $inc: { points: 10, totalReports: 1 }
    })

    // update badge
    await updateBadge(req.user.id)

    res.status(201).json({ message: 'Issue reported!', issue })
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message })
  }
}

// PATCH upvote issue
export const upvoteIssue = async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id)
    if (!issue) {
      return res.status(404).json({ message: 'Issue not found' })
    }

    const alreadyUpvoted = issue.upvotes.includes(req.user.id)
    if (alreadyUpvoted) {
      // remove upvote
      issue.upvotes = issue.upvotes.filter(
        id => id.toString() !== req.user.id
      )
    } else {
      // add upvote
      issue.upvotes.push(req.user.id)

      // give points if 10 upvotes reached
      if (issue.upvotes.length === 10) {
        await User.findByIdAndUpdate(issue.reportedBy, {
          $inc: { points: 20 }
        })
      }
    }

    await issue.save()
    res.status(200).json({
      upvotes: issue.upvotes.length,
      upvoted: !alreadyUpvoted
    })
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message })
  }
}

// PATCH update status — admin only
export const updateIssueStatus = async (req, res) => {
  try {
    const { status, adminNote } = req.body
    const issue = await Issue.findById(req.params.id)
    if (!issue) {
      return res.status(404).json({ message: 'Issue not found' })
    }

    issue.status = status
    if (adminNote) issue.adminNote = adminNote
    await issue.save()

    // if resolved — give points to reporter
    if (status === 'resolved') {
      await User.findByIdAndUpdate(issue.reportedBy, {
        $inc: { points: 50, resolvedReports: 1 }
      })
      await updateBadge(issue.reportedBy)
    }

    res.status(200).json({ message: 'Status updated!', issue })
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message })
  }
}

// GET leaderboard
export const getLeaderboard = async (req, res) => {
  try {
    const users = await User.find({ role: 'citizen' })
      .select('name photo points badge totalReports resolvedReports')
      .sort({ points: -1 })
      .limit(10)
    res.status(200).json(users)
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message })
  }
}

// Helper — update badge based on points
const updateBadge = async (userId) => {
  const user = await User.findById(userId)
  let badge = '🌱 Newcomer'
  if (user.points >= 500) badge = '⭐ Super Citizen'
  else if (user.points >= 300) badge = '🔥 Active Reporter'
  else if (user.points >= 150) badge = '💪 Civic Hero'
  else if (user.points >= 50) badge = '🌟 Rising Star'
  await User.findByIdAndUpdate(userId, { badge })
}