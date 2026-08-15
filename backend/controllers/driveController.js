const pool = require('../config/db');

// @desc    List drives (with company name and applicant count)
// @route   GET /api/drives
const listDrives = async (req, res, next) => {
  try {
    const filter = [];
    const params = [];
    if (req.query.status) {
      filter.push('dr.status = ?');
      params.push(req.query.status);
    }

    const [rows] = await pool.query(
      `SELECT dr.*, c.name AS company_name,
              (SELECT COUNT(*) FROM applications a WHERE a.drive_id = dr.id) AS applicant_count
       FROM drives dr
       JOIN companies c ON c.id = dr.company_id
       ${filter.length ? 'WHERE ' + filter.join(' AND ') : ''}
       ORDER BY dr.drive_date DESC`,
      params
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
};

// @desc    Get a single drive with eligible departments and interview rounds
// @route   GET /api/drives/:id
const getDriveById = async (req, res, next) => {
  try {
    const [driveRows] = await pool.query(
      `SELECT dr.*, c.name AS company_name, c.industry, c.website
       FROM drives dr JOIN companies c ON c.id = dr.company_id
       WHERE dr.id = ?`,
      [req.params.id]
    );
    if (!driveRows.length) return res.status(404).json({ message: 'Drive not found' });

    const [depts] = await pool.query(
      `SELECT d.id, d.name, d.code FROM drive_eligible_departments ded
       JOIN departments d ON d.id = ded.department_id
       WHERE ded.drive_id = ?`,
      [req.params.id]
    );
    const [rounds] = await pool.query(
      'SELECT * FROM interview_rounds WHERE drive_id = ? ORDER BY round_number',
      [req.params.id]
    );

    res.json({ ...driveRows[0], eligibleDepartments: depts, rounds });
  } catch (err) {
    next(err);
  }
};

// @desc    Create a drive with eligible departments
// @route   POST /api/drives
const createDrive = async (req, res, next) => {
  const conn = await pool.getConnection();
  try {
    const { companyId, title, description, packageLpa, driveDate, minCgpa, maxBacklogs, departmentIds } = req.body;

    await conn.beginTransaction();
    const [result] = await conn.query(
      'INSERT INTO drives (company_id, title, description, package_lpa, drive_date, min_cgpa, max_backlogs) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [companyId, title, description, packageLpa, driveDate, minCgpa || 0, maxBacklogs || 0]
    );
    const driveId = result.insertId;

    for (const departmentId of departmentIds || []) {
      await conn.query('INSERT INTO drive_eligible_departments (drive_id, department_id) VALUES (?, ?)', [
        driveId, departmentId
      ]);
    }
    await conn.commit();

    res.status(201).json({ id: driveId, title });
  } catch (err) {
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
};

// @desc    Update a drive's status
// @route   PUT /api/drives/:id/status
const updateDriveStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    await pool.query('UPDATE drives SET status = ? WHERE id = ?', [status, req.params.id]);
    res.json({ id: Number(req.params.id), status });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc  Real-time eligibility check: students in an eligible department for
 *        this drive, meeting its CGPA/backlog bar, who haven't applied yet.
 *        Fetches the drive's thresholds once and binds them as plain
 *        parameters (rather than a correlated subquery per row) so the
 *        query can use the students(department_id, cgpa) index directly.
 * @route GET /api/drives/:id/eligible-students
 */
const getEligibleStudents = async (req, res, next) => {
  try {
    const [driveRows] = await pool.query('SELECT min_cgpa, max_backlogs FROM drives WHERE id = ?', [req.params.id]);
    if (!driveRows.length) return res.status(404).json({ message: 'Drive not found' });
    const { min_cgpa: minCgpa, max_backlogs: maxBacklogs } = driveRows[0];

    const [rows] = await pool.query(
      `SELECT s.id AS student_id, u.name, u.email, s.roll_number, s.cgpa, s.backlog_count,
              d.name AS department_name
       FROM students s
       JOIN users u ON u.id = s.user_id
       JOIN departments d ON d.id = s.department_id
       JOIN drive_eligible_departments ded ON ded.department_id = s.department_id AND ded.drive_id = ?
       LEFT JOIN applications a ON a.student_id = s.id AND a.drive_id = ?
       WHERE s.cgpa >= ? AND s.backlog_count <= ? AND a.id IS NULL
       ORDER BY s.cgpa DESC`,
      [req.params.id, req.params.id, minCgpa, maxBacklogs]
    );

    res.json(rows);
  } catch (err) {
    next(err);
  }
};

module.exports = { listDrives, getDriveById, createDrive, updateDriveStatus, getEligibleStudents };
