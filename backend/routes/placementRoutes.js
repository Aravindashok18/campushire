const express = require('express');
const { createPlacement, listPlacements, updatePlacementStatus } = require('../controllers/placementController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.post('/', protect, authorize('admin', 'recruiter'), createPlacement);
router.get('/', protect, authorize('admin', 'recruiter'), listPlacements);
router.put('/:id/status', protect, updatePlacementStatus);

module.exports = router;
