const pool = require('../config/db');

// @desc    Record an offer/placement for an application
// @route   POST /api/placements
const createPlacement = async (req, res, next) => {
  const conn = await pool.getConnection();
  try {
    const { applicationId, packageLpa, offerDate } = req.body;

    await conn.beginTransaction();
    const [result] = await conn.query(
      'INSERT INTO placements (application_id, package_lpa, offer_date) VALUES (?, ?, ?)',
      [applicationId, packageLpa, offerDate]
    );
    await conn.query("UPDATE applications SET status = 'offered' WHERE id = ?", [applicationId]);
    await conn.commit();

    res.status(201).json({ id: result.insertId, applicationId, packageLpa });
  } catch (err) {
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
};

// @desc    List placements
// @route   GET /api/placements
const listPlacements = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT p.*, u.name AS student_name, d.name AS department_name, c.name AS company_name, dr.title AS drive_title
       FROM placements p
       JOIN applications a ON a.id = p.application_id
       JOIN students s ON s.id = a.student_id
       JOIN users u ON u.id = s.user_id
       JOIN departments d ON d.id = s.department_id
       JOIN drives dr ON dr.id = a.drive_id
       JOIN companies c ON c.id = dr.company_id
       ORDER BY p.offer_date DESC`
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
};

// @desc    Update a placement's status (student accepts/declines)
// @route   PUT /api/placements/:id/status
const updatePlacementStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    await pool.query('UPDATE placements SET status = ? WHERE id = ?', [status, req.params.id]);
    res.json({ id: Number(req.params.id), status });
  } catch (err) {
    next(err);
  }
};

module.exports = { createPlacement, listPlacements, updatePlacementStatus };
