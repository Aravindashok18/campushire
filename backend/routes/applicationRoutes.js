const express = require('express');
const {
  applyToDrive,
  getMyApplications,
  updateApplicationStatus
} = require('../controllers/applicationController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.post('/', protect, authorize('student'), applyToDrive);
router.get('/my', protect, authorize('student'), getMyApplications);
router.put('/:id/status', protect, authorize('admin', 'recruiter'), updateApplicationStatus);

module.exports = router;
