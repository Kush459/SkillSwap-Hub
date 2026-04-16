-- Create database
CREATE DATABASE IF NOT EXISTS skillswap_hub;
USE skillswap_hub;

-- Clients table
CREATE TABLE IF NOT EXISTS clients (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    age INT,
    gender VARCHAR(10),
    aadhar VARCHAR(20) UNIQUE NOT NULL,
    phone VARCHAR(15),
    address TEXT,
    username VARCHAR(50) UNIQUE NOT NULL,
    pin VARCHAR(255) NOT NULL,
    teach_skills TEXT,
    learn_skills TEXT,
    profile_photo TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_username (username),
    INDEX idx_aadhar (aadhar)
);

-- Admins table
CREATE TABLE IF NOT EXISTS admins (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    pin VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Connection requests table
CREATE TABLE IF NOT EXISTS connection_requests (
    id INT PRIMARY KEY AUTO_INCREMENT,
    sender_username VARCHAR(50) NOT NULL,
    receiver_username VARCHAR(50) NOT NULL,
    status ENUM('pending', 'accept', 'reject', 'accepted') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_request (sender_username, receiver_username),
    FOREIGN KEY (sender_username) REFERENCES clients(username) ON DELETE CASCADE,
    FOREIGN KEY (receiver_username) REFERENCES clients(username) ON DELETE CASCADE,
    INDEX idx_sender (sender_username),
    INDEX idx_receiver (receiver_username),
    INDEX idx_status (status)
);

-- Messages table
CREATE TABLE IF NOT EXISTS messages (
    id INT PRIMARY KEY AUTO_INCREMENT,
    sender_username VARCHAR(50) NOT NULL,
    receiver_username VARCHAR(50) NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (sender_username) REFERENCES clients(username) ON DELETE CASCADE,
    FOREIGN KEY (receiver_username) REFERENCES clients(username) ON DELETE CASCADE,
    INDEX idx_sender_receiver (sender_username, receiver_username),
    INDEX idx_receiver_read (receiver_username, is_read)
);

-- Blocked users table
CREATE TABLE IF NOT EXISTS blocked_users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    blocker_username VARCHAR(50) NOT NULL,
    blocked_username VARCHAR(50) NOT NULL,
    blocked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_block (blocker_username, blocked_username),
    FOREIGN KEY (blocker_username) REFERENCES clients(username) ON DELETE CASCADE,
    FOREIGN KEY (blocked_username) REFERENCES clients(username) ON DELETE CASCADE
);

-- Admin logs table
CREATE TABLE IF NOT EXISTS admin_logs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    admin_username VARCHAR(50) NOT NULL,
    action VARCHAR(100) NOT NULL,
    target_username VARCHAR(50) NOT NULL,
    details TEXT,
    logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (admin_username) REFERENCES admins(username) ON DELETE CASCADE,
    FOREIGN KEY (target_username) REFERENCES clients(username) ON DELETE CASCADE,
    INDEX idx_admin (admin_username),
    INDEX idx_target (target_username),
    INDEX idx_logged_at (logged_at)
);

-- Group chats table
CREATE TABLE IF NOT EXISTS group_chats (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    admin_username VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (admin_username) REFERENCES clients(username) ON DELETE CASCADE,
    INDEX idx_admin (admin_username)
);

-- Group members table
CREATE TABLE IF NOT EXISTS group_members (
    id INT PRIMARY KEY AUTO_INCREMENT,
    group_id INT NOT NULL,
    member_username VARCHAR(50) NOT NULL,
    added_by VARCHAR(50) NOT NULL,
    joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_member (group_id, member_username),
    FOREIGN KEY (group_id) REFERENCES group_chats(id) ON DELETE CASCADE,
    FOREIGN KEY (member_username) REFERENCES clients(username) ON DELETE CASCADE,
    FOREIGN KEY (added_by) REFERENCES clients(username) ON DELETE CASCADE,
    INDEX idx_group (group_id),
    INDEX idx_member (member_username)
);

-- Group messages table
CREATE TABLE IF NOT EXISTS group_messages (
    id INT PRIMARY KEY AUTO_INCREMENT,
    group_id INT NOT NULL,
    sender_username VARCHAR(50) NOT NULL,
    message TEXT NOT NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (group_id) REFERENCES group_chats(id) ON DELETE CASCADE,
    FOREIGN KEY (sender_username) REFERENCES clients(username) ON DELETE CASCADE,
    INDEX idx_group (group_id),
    INDEX idx_timestamp (timestamp)
);

-- Global messages table
CREATE TABLE IF NOT EXISTS global_messages (
    id INT PRIMARY KEY AUTO_INCREMENT,
    sender_username VARCHAR(50) NOT NULL,
    message TEXT NOT NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (sender_username) REFERENCES clients(username) ON DELETE CASCADE,
    INDEX idx_sender (sender_username),
    INDEX idx_timestamp (timestamp)
);

-- Create database user
CREATE USER IF NOT EXISTS 'skillapp_user'@'localhost' IDENTIFIED BY 'Onedayiwill';
GRANT ALL PRIVILEGES ON skillswap_hub.* TO 'skillapp_user'@'localhost';
FLUSH PRIVILEGES;

-- Add role column to admins table
ALTER TABLE admins 
ADD COLUMN IF NOT EXISTS role ENUM('administrator', 'moderator') DEFAULT 'moderator';

-- Create initial admin account (plain text)
INSERT INTO admins (username, pin) 
VALUES ('admin', '1234')
ON DUPLICATE KEY UPDATE pin = VALUES(pin);

-- Set admin role to administrator
UPDATE admins SET role = 'administrator' WHERE username = 'admin';

-- Status consistency fix
UPDATE connection_requests 
SET status = 'accepted' 
WHERE status = 'accept';

-- Check admin accounts
SELECT username, LENGTH(pin) as pin_length, role FROM admins;

-- Check all tables
SHOW TABLES;

-- Check table structure
DESCRIBE admins;
DESCRIBE clients;

-- Count total clients
SELECT COUNT(*) as total_clients FROM clients;

-- Count total admins
SELECT COUNT(*) as admin_count FROM admins;

-- View recent admin logs
SELECT * FROM admin_logs ORDER BY logged_at DESC LIMIT 10;

-- View client activity
SELECT username, MAX(timestamp) as last_active FROM client_logs GROUP BY username;

-- Check connection requests
SELECT * FROM connection_requests ORDER BY created_at DESC LIMIT 10;

-- Check messages count
SELECT COUNT(*) as total_messages FROM messages;

-- Check group chats
SELECT * FROM group_chats;

-- View all data overview
SELECT 
    (SELECT COUNT(*) FROM clients) as total_clients,
    (SELECT COUNT(*) FROM admins) as total_admins,
    (SELECT COUNT(*) FROM connection_requests WHERE status = 'accepted') as total_connections,
    (SELECT COUNT(*) FROM messages) as total_messages,
    (SELECT COUNT(*) FROM group_chats) as total_groups;

-- After running fix_admin.py, verify hash update
SELECT username, LENGTH(pin) as pin_length FROM admins WHERE username = 'admin';

-- Manual password update (if needed)
-- First get hash from Python: generate_password_hash("@admin123")
-- Then update: UPDATE admins SET pin = 'pbkdf2:sha256:...' WHERE username = 'admin';

-- Find inactive clients (no activity in 30 days)
SELECT c.username, c.name, MAX(l.timestamp) as last_active
FROM clients c
LEFT JOIN client_logs l ON c.username = l.username
GROUP BY c.username, c.name
HAVING last_active < DATE_SUB(NOW(), INTERVAL 30 DAY) OR last_active IS NULL;

-- Find duplicate usernames
SELECT username, COUNT(*) as count 
FROM clients 
GROUP BY username 
HAVING count > 1;

-- Clear old logs (older than 90 days)
DELETE FROM admin_logs WHERE logged_at < DATE_SUB(NOW(), INTERVAL 90 DAY);
DELETE FROM client_logs WHERE timestamp < DATE_SUB(NOW(), INTERVAL 90 DAY);

-- Database size check
SELECT 
    table_name AS `Table`,
    ROUND(((data_length + index_length) / 1024 / 1024), 2) AS `Size (MB)`
FROM information_schema.TABLES
WHERE table_schema = "skillswap_hub"
ORDER BY (data_length + index_length) DESC;

USE skillswap_hub;

-- Add timestamp column if it doesn't exist
ALTER TABLE admin_logs 
ADD COLUMN IF NOT EXISTS timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP AFTER logged_at;

-- Or rename logged_at to timestamp
ALTER TABLE admin_logs 
CHANGE COLUMN logged_at timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP;