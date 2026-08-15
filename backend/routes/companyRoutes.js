const express = require('express');
const { listCompanies, createCompany } = require('../controllers/companyController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/', listCompanies);
router.post('/', protect, authorize('admin'), createCompany);

module.exports = router;
