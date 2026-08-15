const express = require('express');
const {
  listDrives,
  getDriveById,
  createDrive,
  updateDriveStatus,
  getEligibleStudents
} = require('../controllers/driveController');
const { getDriveApplications } = require('../controllers/applicationController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, listDrives);
router.post('/', protect, authorize('admin'), createDrive);
router.get('/:id', protect, getDriveById);
router.put('/:id/status', protect, authorize('admin'), updateDriveStatus);
router.get('/:id/eligible-students', protect, authorize('admin', 'recruiter'), getEligibleStudents);
router.get('/:driveId/applications', protect, authorize('admin', 'recruiter'), getDriveApplications);

module.exports = router;
