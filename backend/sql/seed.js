require('dotenv').config();
const bcrypt = require('bcryptjs');
const pool = require('../config/db');

const DEPARTMENTS = [
  ['Computer Science', 'CSE'],
  ['Electronics & Communication', 'ECE'],
  ['Mechanical Engineering', 'MECH'],
  ['Information Technology', 'IT']
];

const COMPANIES = [
  ['Nimbus Systems', 'Cloud Infrastructure', 'https://nimbussystems.example.com'],
  ['Vertex Analytics', 'Data & AI', 'https://vertexanalytics.example.com'],
  ['Ironclad Robotics', 'Hardware/Robotics', 'https://ironcladrobotics.example.com']
];

const FIRST_NAMES = ['Aarav', 'Diya', 'Kabir', 'Isha', 'Rohan', 'Meera', 'Vihaan', 'Sana', 'Arjun', 'Tara',
  'Kunal', 'Priya', 'Dev', 'Anika', 'Yash', 'Riya', 'Ansh', 'Neha', 'Karan', 'Simran'];
const LAST_NAMES = ['Sharma', 'Patel', 'Nair', 'Reddy', 'Iyer', 'Gupta', 'Menon', 'Rao', 'Singh', 'Das'];

const run = async () => {
  const conn = await pool.getConnection();
  try {
    await conn.query('SET FOREIGN_KEY_CHECKS = 0');
    for (const table of [
      'placements', 'applications', 'interview_rounds', 'drive_eligible_departments',
      'drives', 'companies', 'students', 'departments', 'users'
    ]) {
      await conn.query(`TRUNCATE ${table}`);
    }
    await conn.query('SET FOREIGN_KEY_CHECKS = 1');

    const passwordHash = await bcrypt.hash('password123', 10);

    const [adminUser] = await conn.query('INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)', [
      'Admin User', 'admin@campushire.io', passwordHash, 'admin'
    ]);
    await conn.query('INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)', [
      'Recruiter User', 'recruiter@campushire.io', passwordHash, 'recruiter'
    ]);

    const departmentIds = [];
    for (const [name, code] of DEPARTMENTS) {
      const [res] = await conn.query('INSERT INTO departments (name, code) VALUES (?, ?)', [name, code]);
      departmentIds.push(res.insertId);
    }

    const companyIds = [];
    for (const [name, industry, website] of COMPANIES) {
      const [res] = await conn.query('INSERT INTO companies (name, industry, website) VALUES (?, ?, ?)', [
        name, industry, website
      ]);
      companyIds.push(res.insertId);
    }

    const studentIds = [];
    for (let i = 0; i < 40; i++) {
      const first = FIRST_NAMES[i % FIRST_NAMES.length];
      const last = LAST_NAMES[i % LAST_NAMES.length];
      const email = `student${i + 1}@campushire.io`;
      const [userRes] = await conn.query('INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)', [
        `${first} ${last}`, email, passwordHash, 'student'
      ]);
      const departmentId = departmentIds[i % departmentIds.length];
      const cgpa = (6 + Math.random() * 4).toFixed(2);
      const backlogs = i % 7 === 0 ? 1 : 0;
      const [studentRes] = await conn.query(
        'INSERT INTO students (user_id, roll_number, department_id, cgpa, backlog_count, graduation_year, phone) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [userRes.insertId, `2024${String(i + 1).padStart(3, '0')}`, departmentId, cgpa, backlogs, 2025, `98765${String(10000 + i)}`]
      );
      studentIds.push({ id: studentRes.insertId, departmentId, cgpa: Number(cgpa), backlogs });
    }

    const driveIds = [];
    const driveConfigs = [
      { companyIdx: 0, title: 'Software Engineer', package: 12.5, minCgpa: 7.0, maxBacklogs: 0, depts: [0, 3] },
      { companyIdx: 1, title: 'Data Analyst', package: 9.5, minCgpa: 6.5, maxBacklogs: 1, depts: [0, 1, 3] },
      { companyIdx: 2, title: 'Embedded Systems Engineer', package: 8.0, minCgpa: 6.0, maxBacklogs: 1, depts: [1, 2] }
    ];

    for (const cfg of driveConfigs) {
      const [res] = await conn.query(
        'INSERT INTO drives (company_id, title, description, package_lpa, drive_date, min_cgpa, max_backlogs, status) VALUES (?, ?, ?, ?, DATE_ADD(CURDATE(), INTERVAL 14 DAY), ?, ?, ?)',
        [companyIds[cfg.companyIdx], cfg.title, `${cfg.title} role — campus recruitment drive.`, cfg.package, cfg.minCgpa, cfg.maxBacklogs, 'upcoming']
      );
      const driveId = res.insertId;
      driveIds.push(driveId);

      for (const deptIdx of cfg.depts) {
        await conn.query('INSERT INTO drive_eligible_departments (drive_id, department_id) VALUES (?, ?)', [
          driveId, departmentIds[deptIdx]
        ]);
      }

      await conn.query('INSERT INTO interview_rounds (drive_id, round_number, name, round_date) VALUES (?, 1, ?, DATE_ADD(CURDATE(), INTERVAL 21 DAY))', [
        driveId, 'Online Assessment'
      ]);
      await conn.query('INSERT INTO interview_rounds (drive_id, round_number, name, round_date) VALUES (?, 2, ?, DATE_ADD(CURDATE(), INTERVAL 28 DAY))', [
        driveId, 'Technical Interview'
      ]);
    }

    // A handful of applications so the dashboard has data to show.
    let applicationCount = 0;
    for (const student of studentIds.slice(0, 20)) {
      const driveId = driveIds[student.id % driveIds.length];
      const statuses = ['applied', 'shortlisted', 'interviewing', 'offered', 'rejected'];
      const status = statuses[student.id % statuses.length];
      try {
        const [appRes] = await conn.query(
          'INSERT INTO applications (student_id, drive_id, status) VALUES (?, ?, ?)',
          [student.id, driveId, status]
        );
        applicationCount++;
        if (status === 'offered') {
          const drive = driveConfigs.find((_, i) => driveIds[i] === driveId);
          await conn.query(
            'INSERT INTO placements (application_id, package_lpa, offer_date, status) VALUES (?, ?, CURDATE(), ?)',
            [appRes.insertId, drive.package, 'accepted']
          );
        }
      } catch {
        // duplicate student/drive pair from modulo collisions — skip
      }
    }

    console.log('Seed complete:');
    console.log(`  ${departmentIds.length} departments, ${companyIds.length} companies, ${studentIds.length} students`);
    console.log(`  ${driveIds.length} drives, ${applicationCount} applications`);
    console.log('  Admin login: admin@campushire.io / password123');
    console.log('  Recruiter login: recruiter@campushire.io / password123');
    console.log('  Student login: student1@campushire.io / password123');
  } finally {
    conn.release();
  }
};

run()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
});
