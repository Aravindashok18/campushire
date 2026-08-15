const pool = require('../config/db');

// @desc    List companies
// @route   GET /api/companies
const listCompanies = async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT * FROM companies ORDER BY name');
    res.json(rows);
  } catch (err) {
    next(err);
  }
};

// @desc    Create a company
// @route   POST /api/companies
const createCompany = async (req, res, next) => {
  try {
    const { name, industry, website } = req.body;
    const [result] = await pool.query('INSERT INTO companies (name, industry, website) VALUES (?, ?, ?)', [
      name, industry, website
    ]);
    res.status(201).json({ id: result.insertId, name, industry, website });
  } catch (err) {
    next(err);
  }
};

module.exports = { listCompanies, createCompany };
