const pool = require('../config/db');

// @desc    Search/list students (admin/recruiter)
// @route   GET /api/students?search=&departmentId=
const listStudents = async (req, res, next) => {
  try {
    const filter = [];
    const params = [];

    if (req.query.search) {
      filter.push('(u.name LIKE ? OR s.roll_number LIKE ? OR u.email LIKE ?)');
      const term = `%${req.query.search}%`;
      params.push(term, term, term);
    }
    if (req.query.departmentId) {
      filter.push('s.department_id = ?');
      params.push(req.query.departmentId);
    }

    const [rows] = await pool.query(
      `SELECT s.id, u.name, u.email, s.roll_number, s.cgpa, s.backlog_count, s.graduation_year,
              d.name AS department_name
       FROM students s
       JOIN users u ON u.id = s.user_id
       JOIN departments d ON d.id = s.department_id
       ${filter.length ? 'WHERE ' + filter.join(' AND ') : ''}
       ORDER BY u.name`,
      params
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
};

// @desc    Get a single student's profile with application history
// @route   GET /api/students/:id
const getStudentById = async (req, res, next) => {
  try {
    const [studentRows] = await pool.query(
      `SELECT s.*, u.name, u.email, d.name AS department_name
       FROM students s
       JOIN users u ON u.id = s.user_id
       JOIN departments d ON d.id = s.department_id
       WHERE s.id = ?`,
      [req.params.id]
    );
    if (!studentRows.length) return res.status(404).json({ message: 'Student not found' });

    const [applications] = await pool.query(
      `SELECT a.*, dr.title, c.name AS company_name
       FROM applications a
       JOIN drives dr ON dr.id = a.drive_id
       JOIN companies c ON c.id = dr.company_id
       WHERE a.student_id = ?`,
      [req.params.id]
    );

    res.json({ ...studentRows[0], applications });
  } catch (err) {
    next(err);
  }
};

module.exports = { listStudents, getStudentById };
