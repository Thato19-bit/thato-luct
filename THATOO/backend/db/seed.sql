

DROP DATABASE IF EXISTS luct_reporting;
CREATE DATABASE luct_reporting CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE luct_reporting;


CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE,
  role VARCHAR(50),
  password_hash VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE classes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  class_name VARCHAR(150) NOT NULL,
  faculty_name VARCHAR(150),
  venue VARCHAR(100),
  scheduled_time VARCHAR(100),
  total_registered INT DEFAULT 0
);

-- Courses table
CREATE TABLE courses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  code VARCHAR(50),
  stream VARCHAR(100)
);

-- Reports table
CREATE TABLE reports (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(200),
  description TEXT,
  date DATE,
  created_by INT,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
);

-- Sample users
INSERT INTO users (name, email, role, password_hash) VALUES
('Demo User', 'demo@luct.edu', 'Admin', 'demo-hash'),
('Mpho Kekana', 'mpho@luct.edu', 'Lecturer', 'demo-hash'),
('Thabo Molefe', 'thabo@luct.edu', 'Student', 'demo-hash'),
('Palesa Lesotho', 'palesa@luct.edu', 'Student', 'demo-hash');

-- Sample classes (including Sesotho students count example)
INSERT INTO classes (class_name, faculty_name, venue, scheduled_time, total_registered) VALUES
('BIT 2025', 'Faculty of IT', 'Room 12', '10:00 AM', 35),
('BBA 2025', 'Faculty of Business', 'Hall 3', '2:00 PM', 42),
('Education 2025', 'Faculty of Education', 'Room 7', '12:00 PM', 28);

-- Sample courses
INSERT INTO courses (name, code, stream) VALUES
('Business Mathematics II', 'BMA202', 'BBA'),
('Introduction to Databases', 'BIDB1210', 'BIT'),


-- Sample reports
INSERT INTO reports (title, description, date, created_by) VALUES
('Lecture Delay', 'Class delayed due to projector issues', '2025-09-15', 2),
('Student Feedback', 'Positive feedback from Sesotho students', '2025-09-16', 3);

-- Optional: a small view to help the app
CREATE VIEW summary_view AS
SELECT
  (SELECT COUNT(*) FROM reports) AS totalReports,
  (SELECT COUNT(*) FROM classes) AS totalClasses,
  (SELECT COUNT(*) FROM courses) AS totalCourses;
