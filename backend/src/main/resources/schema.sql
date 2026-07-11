-- Relational PostgreSQL schema for DSA Placement Platform

CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(50) PRIMARY KEY,
    username VARCHAR(100) NOT NULL,
    theme VARCHAR(10) DEFAULT 'dark',
    daily_goal_minutes INT DEFAULT 45,
    target_completion_date DATE
);

CREATE TABLE IF NOT EXISTS user_progress (
    id VARCHAR(100) PRIMARY KEY, -- Composite key user_id + track_id
    user_id VARCHAR(50) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    track_id VARCHAR(50) NOT NULL,
    current_streak INT DEFAULT 0,
    longest_streak INT DEFAULT 0,
    last_active_date DATE,
    version VARCHAR(20) DEFAULT '1.0.0'
);

CREATE TABLE IF NOT EXISTS completed_resources (
    progress_id VARCHAR(100) NOT NULL REFERENCES user_progress(id) ON DELETE CASCADE,
    resource_id VARCHAR(100) NOT NULL,
    PRIMARY KEY (progress_id, resource_id)
);

CREATE TABLE IF NOT EXISTS completed_problems (
    progress_id VARCHAR(100) NOT NULL REFERENCES user_progress(id) ON DELETE CASCADE,
    problem_id VARCHAR(100) NOT NULL,
    PRIMARY KEY (progress_id, problem_id)
);

CREATE TABLE IF NOT EXISTS day_progress (
    id VARCHAR(120) PRIMARY KEY, -- progress_id + day_id
    progress_id VARCHAR(100) NOT NULL REFERENCES user_progress(id) ON DELETE CASCADE,
    day_id VARCHAR(100) NOT NULL,
    completed BOOLEAN DEFAULT FALSE,
    completed_at DATE,
    reflection TEXT,
    actual_time_spent INT DEFAULT 0
);

CREATE TABLE IF NOT EXISTS day_checklist_items (
    day_progress_id VARCHAR(120) NOT NULL REFERENCES day_progress(id) ON DELETE CASCADE,
    item_id VARCHAR(100) NOT NULL,
    PRIMARY KEY (day_progress_id, item_id)
);

CREATE TABLE IF NOT EXISTS user_notes (
    id VARCHAR(120) PRIMARY KEY, -- progress_id + day_id
    progress_id VARCHAR(100) NOT NULL REFERENCES user_progress(id) ON DELETE CASCADE,
    day_id VARCHAR(100) NOT NULL,
    content TEXT,
    updated_at TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS revisions (
    id VARCHAR(100) PRIMARY KEY,
    progress_id VARCHAR(100) NOT NULL REFERENCES user_progress(id) ON DELETE CASCADE,
    problem_id VARCHAR(100) NOT NULL,
    problem_title VARCHAR(150) NOT NULL,
    difficulty VARCHAR(20) NOT NULL,
    pattern VARCHAR(100) NOT NULL,
    url VARCHAR(255),
    platform VARCHAR(50),
    interval_stage INT DEFAULT 0,
    due_date DATE NOT NULL,
    completed_at DATE
);

CREATE TABLE IF NOT EXISTS study_times (
    id BIGSERIAL PRIMARY KEY,
    progress_id VARCHAR(100) NOT NULL REFERENCES user_progress(id) ON DELETE CASCADE,
    log_date DATE NOT NULL,
    duration_minutes INT NOT NULL,
    UNIQUE (progress_id, log_date)
);
