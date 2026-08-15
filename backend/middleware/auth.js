const jwt = require('jsonwebtoken');
const pool = require('../config/db');

const protect = async (req, res, next) => {
  let token;
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) {
    token = header.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token provided' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const [rows] = await pool.query('SELECT id, name, email, role FROM users WHERE id = ?', [decoded.id]);
    if (!rows.length) {
      return res.status(401).json({ message: 'Not authorized, user no longer exists' });
    }
    req.user = rows[0];

    if (req.user.role === 'student') {
      const [studentRows] = await pool.query('SELECT id FROM students WHERE user_id = ?', [req.user.id]);
      req.user.studentId = studentRows[0]?.id || null;
    }

    next();
  } catch (err) {
    return res.status(401).json({ message: 'Not authorized, invalid token' });
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: `Role '${req.user.role}' is not permitted to access this resource` });
    }
    next();
  };
};

module.exports = { protect, authorize };
