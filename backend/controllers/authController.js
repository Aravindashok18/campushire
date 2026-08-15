const bcrypt = require('bcryptjs');
const pool = require('../config/db');
const generateToken = require('../utils/generateToken');

// @desc    Register a new student account
// @route   POST /api/auth/register
const register = async (req, res, next) => {
  const conn = await pool.getConnection();
  try {
    const { name, email, password, rollNumber, departmentId, cgpa, graduationYear, phone } = req.body;

    const [existing] = await conn.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length) {
      return res.status(400).json({ message: 'An account with this email already exists' });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    await conn.beginTransaction();
    const [userResult] = await conn.query(
      'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
      [name, email, passwordHash, 'student']
    );
    await conn.query(
      'INSERT INTO students (user_id, roll_number, department_id, cgpa, graduation_year, phone) VALUES (?, ?, ?, ?, ?, ?)',
      [userResult.insertId, rollNumber, departmentId, cgpa, graduationYear, phone || null]
    );
    await conn.commit();

    res.status(201).json({
      id: userResult.insertId,
      name,
      email,
      role: 'student',
      token: generateToken(userResult.insertId, 'student')
    });
  } catch (err) {
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
};

// @desc    Authenticate and get token
// @route   POST /api/auth/login
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    const user = rows[0];

    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user.id, user.role)
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get logged-in user's profile
// @route   GET /api/auth/me
const getMe = async (req, res, next) => {
  try {
    res.json(req.user);
  } catch (err) {
    next(err);
  }
};

module.exports = { register, login, getMe };
