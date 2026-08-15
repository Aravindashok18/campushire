const express = require('express');
const { listDepartments, createDepartment } = require('../controllers/departmentController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/', listDepartments);
router.post('/', protect, authorize('admin'), createDepartment);

module.exports = router;
