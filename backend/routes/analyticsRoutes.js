const express = require('express');
const {
  getSummary,
  getPlacementByDepartment,
  getPackageDistribution,
  getDriveFunnel
} = require('../controllers/analyticsController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect, authorize('admin', 'recruiter'));

router.get('/summary', getSummary);
router.get('/placement-by-department', getPlacementByDepartment);
router.get('/package-distribution', getPackageDistribution);
router.get('/drive-funnel', getDriveFunnel);

module.exports = router;
