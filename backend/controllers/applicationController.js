const pool = require('../config/db');

// @desc    Student applies to a drive (server-side eligibility enforced)
// @route   POST /api/applications
const applyToDrive = async (req, res, next) => {
  try {
    const { driveId } = req.body;
    const studentId = req.user.studentId;
    if (!studentId) return res.status(403).json({ message: 'Only students can apply to drives' });

    const [eligible] = await pool.query(
      `SELECT s.id
       FROM students s
       JOIN drives dr ON dr.id = ?
       JOIN drive_eligible_departments ded ON ded.drive_id = dr.id AND ded.department_id = s.department_id
       WHERE s.id = ? AND s.cgpa >= dr.min_cgpa AND s.backlog_count <= dr.max_backlogs`,
      [driveId, studentId]
    );
    if (!eligible.length) {
      return res.status(400).json({ message: 'You do not meet the eligibility criteria for this drive' });
    }

    const [result] = await pool.query('INSERT INTO applications (student_id, drive_id) VALUES (?, ?)', [
      studentId, driveId
    ]);
    res.status(201).json({ id: result.insertId, driveId, status: 'applied' });
  } catch (err) {
    next(err);
  }
};

// @desc    Get logged-in student's applications
// @route   GET /api/applications/my
const getMyApplications = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT a.*, dr.title, dr.package_lpa, c.name AS company_name
       FROM applications a
       JOIN drives dr ON dr.id = a.drive_id
       JOIN companies c ON c.id = dr.company_id
       WHERE a.student_id = ?
       ORDER BY a.applied_at DESC`,
      [req.user.studentId]
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
};

// @desc    Get all applications for a drive (recruiter/admin)
// @route   GET /api/drives/:driveId/applications
const getDriveApplications = async (req, res, next) => {
  try {
    const filter = ['a.drive_id = ?'];
    const params = [req.params.driveId];
    if (req.query.status) {
      filter.push('a.status = ?');
      params.push(req.query.status);
    }

    const [rows] = await pool.query(
      `SELECT a.*, u.name, u.email, s.roll_number, s.cgpa, d.name AS department_name
       FROM applications a
       JOIN students s ON s.id = a.student_id
       JOIN users u ON u.id = s.user_id
       JOIN departments d ON d.id = s.department_id
       WHERE ${filter.join(' AND ')}
       ORDER BY s.cgpa DESC`,
      params
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
};

// @desc    Update an application's status (recruiter/admin)
// @route   PUT /api/applications/:id/status
const updateApplicationStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    await pool.query('UPDATE applications SET status = ? WHERE id = ?', [status, req.params.id]);
    res.json({ id: Number(req.params.id), status });
  } catch (err) {
    next(err);
  }
};

module.exports = { applyToDrive, getMyApplications, getDriveApplications, updateApplicationStatus };
