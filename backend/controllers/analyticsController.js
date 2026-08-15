const pool = require('../config/db');

// @desc    High-level dashboard summary
// @route   GET /api/analytics/summary
const getSummary = async (req, res, next) => {
  try {
    const [[studentCount]] = await pool.query('SELECT COUNT(*) AS count FROM students');
    const [[driveCount]] = await pool.query('SELECT COUNT(*) AS count FROM drives');
    const [[applicationCount]] = await pool.query('SELECT COUNT(*) AS count FROM applications');
    const [[placementCount]] = await pool.query("SELECT COUNT(*) AS count FROM placements WHERE status = 'accepted'");
    const [[avgPackage]] = await pool.query(
      "SELECT AVG(package_lpa) AS avg FROM placements WHERE status = 'accepted'"
    );

    res.json({
      studentCount: studentCount.count,
      driveCount: driveCount.count,
      applicationCount: applicationCount.count,
      placementCount: placementCount.count,
      placementRate: studentCount.count ? Number(((placementCount.count / studentCount.count) * 100).toFixed(1)) : 0,
      avgPackageLpa: avgPackage.avg ? Number(Number(avgPackage.avg).toFixed(2)) : 0
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Placement rate by department
// @route   GET /api/analytics/placement-by-department
const getPlacementByDepartment = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT d.name AS department, COUNT(DISTINCT s.id) AS totalStudents,
              COUNT(DISTINCT CASE WHEN p.status = 'accepted' THEN s.id END) AS placedStudents
       FROM departments d
       LEFT JOIN students s ON s.department_id = d.id
       LEFT JOIN applications a ON a.student_id = s.id
       LEFT JOIN placements p ON p.application_id = a.id
       GROUP BY d.id, d.name
       ORDER BY d.name`
    );
    res.json(
      rows.map((r) => ({
        department: r.department,
        totalStudents: r.totalStudents,
        placedStudents: r.placedStudents,
        placementRate: r.totalStudents ? Number(((r.placedStudents / r.totalStudents) * 100).toFixed(1)) : 0
      }))
    );
  } catch (err) {
    next(err);
  }
};

// @desc    Offered package distribution (histogram buckets)
// @route   GET /api/analytics/package-distribution
const getPackageDistribution = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT
         CASE
           WHEN package_lpa < 6 THEN '<6 LPA'
           WHEN package_lpa < 9 THEN '6-9 LPA'
           WHEN package_lpa < 12 THEN '9-12 LPA'
           ELSE '12+ LPA'
         END AS bucket,
         COUNT(*) AS count
       FROM placements
       WHERE status = 'accepted'
       GROUP BY bucket`
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
};

// @desc    Application funnel per drive (applied -> shortlisted -> offered)
// @route   GET /api/analytics/drive-funnel
const getDriveFunnel = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT dr.title, c.name AS company_name,
              COUNT(*) AS applied,
              SUM(CASE WHEN a.status IN ('shortlisted', 'interviewing', 'offered') THEN 1 ELSE 0 END) AS shortlisted,
              SUM(CASE WHEN a.status = 'offered' THEN 1 ELSE 0 END) AS offered
       FROM applications a
       JOIN drives dr ON dr.id = a.drive_id
       JOIN companies c ON c.id = dr.company_id
       GROUP BY dr.id, dr.title, c.name
       ORDER BY dr.drive_date DESC`
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
};

module.exports = { getSummary, getPlacementByDepartment, getPackageDistribution, getDriveFunnel };
