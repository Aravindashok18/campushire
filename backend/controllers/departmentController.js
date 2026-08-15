const pool = require('../config/db');

// @desc    List departments
// @route   GET /api/departments
const listDepartments = async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT * FROM departments ORDER BY name');
    res.json(rows);
  } catch (err) {
    next(err);
  }
};

// @desc    Create a department
// @route   POST /api/departments
const createDepartment = async (req, res, next) => {
  try {
    const { name, code } = req.body;
    const [result] = await pool.query('INSERT INTO departments (name, code) VALUES (?, ?)', [name, code]);
    res.status(201).json({ id: result.insertId, name, code });
  } catch (err) {
    next(err);
  }
};

module.exports = { listDepartments, createDepartment };
