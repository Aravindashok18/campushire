-- CampusHire schema: 9 normalized tables covering accounts, academic
-- structure, recruitment drives, and the application/placement pipeline.

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('admin', 'recruiter', 'student') NOT NULL DEFAULT 'student',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS departments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  code VARCHAR(10) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS students (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL UNIQUE,
  roll_number VARCHAR(30) NOT NULL UNIQUE,
  department_id INT NOT NULL,
  cgpa DECIMAL(3, 2) NOT NULL,
  backlog_count INT NOT NULL DEFAULT 0,
  graduation_year INT NOT NULL,
  phone VARCHAR(20),
  resume_url VARCHAR(255),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (department_id) REFERENCES departments(id),
  INDEX idx_students_department (department_id),
  INDEX idx_students_cgpa (cgpa),
  INDEX idx_students_grad_year (graduation_year)
);

CREATE TABLE IF NOT EXISTS companies (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  industry VARCHAR(120),
  website VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS drives (
  id INT AUTO_INCREMENT PRIMARY KEY,
  company_id INT NOT NULL,
  title VARCHAR(160) NOT NULL,
  description TEXT,
  package_lpa DECIMAL(6, 2) NOT NULL,
  drive_date DATE NOT NULL,
  min_cgpa DECIMAL(3, 2) NOT NULL DEFAULT 0,
  max_backlogs INT NOT NULL DEFAULT 0,
  status ENUM('upcoming', 'ongoing', 'closed') NOT NULL DEFAULT 'upcoming',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
  INDEX idx_drives_company (company_id),
  INDEX idx_drives_status (status),
  INDEX idx_drives_min_cgpa (min_cgpa)
);

-- Many-to-many: which departments are eligible for a given drive.
CREATE TABLE IF NOT EXISTS drive_eligible_departments (
  drive_id INT NOT NULL,
  department_id INT NOT NULL,
  PRIMARY KEY (drive_id, department_id),
  FOREIGN KEY (drive_id) REFERENCES drives(id) ON DELETE CASCADE,
  FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS applications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  drive_id INT NOT NULL,
  status ENUM('applied', 'shortlisted', 'interviewing', 'offered', 'rejected') NOT NULL DEFAULT 'applied',
  applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_student_drive (student_id, drive_id),
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  FOREIGN KEY (drive_id) REFERENCES drives(id) ON DELETE CASCADE,
  INDEX idx_applications_drive_status (drive_id, status),
  INDEX idx_applications_student (student_id)
);

CREATE TABLE IF NOT EXISTS interview_rounds (
  id INT AUTO_INCREMENT PRIMARY KEY,
  drive_id INT NOT NULL,
  round_number INT NOT NULL,
  name VARCHAR(120) NOT NULL,
  round_date DATE,
  FOREIGN KEY (drive_id) REFERENCES drives(id) ON DELETE CASCADE,
  UNIQUE KEY uq_drive_round (drive_id, round_number)
);

CREATE TABLE IF NOT EXISTS placements (
  id INT AUTO_INCREMENT PRIMARY KEY,
  application_id INT NOT NULL UNIQUE,
  package_lpa DECIMAL(6, 2) NOT NULL,
  offer_date DATE NOT NULL,
  status ENUM('pending', 'accepted', 'declined') NOT NULL DEFAULT 'pending',
  FOREIGN KEY (application_id) REFERENCES applications(id) ON DELETE CASCADE
);
