const express = require('express');
const { listStudents, getStudentById } = require('../controllers/studentController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, authorize('admin', 'recruiter'), listStudents);
router.get('/:id', protect, authorize('admin', 'recruiter'), getStudentById);

module.exports = router;
