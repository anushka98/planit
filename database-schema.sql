-- PlanIt Database Schema for Neon Postgres
-- Run this in the Neon SQL Editor to create your database tables

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Events table
CREATE TABLE IF NOT EXISTS events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    type VARCHAR(100) NOT NULL,
    date VARCHAR(50) NOT NULL,
    time VARCHAR(20),
    venue TEXT,
    description TEXT,
    total_budget DECIMAL(10, 2) DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Guests table
CREATE TABLE IF NOT EXISTS guests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(50),
    rsvp VARCHAR(20) NOT NULL CHECK (rsvp IN ('confirmed', 'pending', 'declined')),
    plus_one BOOLEAN DEFAULT FALSE,
    dietary TEXT,
    event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_guests_event_id ON guests(event_id);
CREATE INDEX IF NOT EXISTS idx_guests_rsvp ON guests(rsvp);

-- Tasks table
CREATE TABLE IF NOT EXISTS tasks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    assignee VARCHAR(255),
    due_date VARCHAR(50),
    status VARCHAR(20) NOT NULL CHECK (status IN ('todo', 'in-progress', 'completed')),
    priority VARCHAR(20) NOT NULL CHECK (priority IN ('low', 'medium', 'high')),
    event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_tasks_event_id ON tasks(event_id);
CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
CREATE INDEX IF NOT EXISTS idx_tasks_priority ON tasks(priority);

-- Vendors table
CREATE TABLE IF NOT EXISTS vendors (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    contact VARCHAR(50),
    email VARCHAR(255),
    total DECIMAL(10, 2) NOT NULL,
    paid DECIMAL(10, 2) DEFAULT 0,
    due_date VARCHAR(50),
    status VARCHAR(20) NOT NULL CHECK (status IN ('paid', 'partial', 'pending')),
    event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_vendors_event_id ON vendors(event_id);
CREATE INDEX IF NOT EXISTS idx_vendors_status ON vendors(status);

-- Budget Lines table
CREATE TABLE IF NOT EXISTS budget_lines (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    category VARCHAR(100) NOT NULL,
    budgeted DECIMAL(10, 2) NOT NULL,
    spent DECIMAL(10, 2) DEFAULT 0,
    event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_budget_lines_event_id ON budget_lines(event_id);

-- Insert sample event
INSERT INTO events (name, type, date, time, venue, description)
VALUES (
    'Sarah & Michael''s Wedding',
    'Wedding',
    '2025-12-15',
    '18:00',
    'Grand Ballroom, NYC',
    'A beautiful celebration of love and unity, bringing together family and friends for an unforgettable evening.'
) ON CONFLICT DO NOTHING
RETURNING id;

-- Note: To insert sample data, first get the event_id from the above query
-- Then replace <event_id> below with the actual UUID

-- Sample guests (replace <event_id> with actual event UUID)
/*
INSERT INTO guests (name, email, phone, rsvp, plus_one, dietary, event_id)
VALUES 
    ('Sarah Johnson', 'sarah.j@email.com', '(555) 123-4567', 'confirmed', true, 'Vegetarian', '<event_id>'),
    ('Michael Chen', 'mchen@email.com', '(555) 234-5678', 'confirmed', false, 'None', '<event_id>'),
    ('Emily Rodriguez', 'emily.r@email.com', '(555) 345-6789', 'pending', true, 'Gluten-free', '<event_id>'),
    ('David Thompson', 'dthompson@email.com', '(555) 456-7890', 'confirmed', true, 'None', '<event_id>');

-- Sample tasks
INSERT INTO tasks (title, description, assignee, due_date, status, priority, event_id)
VALUES 
    ('Finalize Venue Contract', 'Review and sign the final venue agreement', 'Sarah Johnson', 'Nov 8, 2025', 'completed', 'high', '<event_id>'),
    ('Book Photographer', 'Confirm availability and secure deposit', 'Michael Chen', 'Nov 12, 2025', 'in-progress', 'high', '<event_id>'),
    ('Send Invitations', 'Mail physical invitations to all guests', 'Emily Rodriguez', 'Nov 15, 2025', 'in-progress', 'medium', '<event_id>');

-- Sample vendors
INSERT INTO vendors (name, category, contact, email, total, paid, due_date, status, event_id)
VALUES 
    ('Grand Ballroom NYC', 'Venue', '(555) 100-0001', 'events@grandballroom.com', 15000, 15000, 'Oct 1, 2025', 'paid', '<event_id>'),
    ('Elegant Catering Co.', 'Catering', '(555) 100-0002', 'info@elegantcatering.com', 12000, 6000, 'Dec 1, 2025', 'partial', '<event_id>'),
    ('Perfect Moments Photography', 'Photography', '(555) 100-0003', 'hello@perfectmoments.com', 3500, 1000, 'Dec 15, 2025', 'partial', '<event_id>');

-- Sample budget lines
INSERT INTO budget_lines (category, budgeted, spent, event_id)
VALUES 
    ('Venue', 15000, 15000, '<event_id>'),
    ('Catering', 12000, 6000, '<event_id>'),
    ('Photography', 4000, 1000, '<event_id>'),
    ('Florals', 5000, 0, '<event_id>'),
    ('Decor', 3500, 3500, '<event_id>'),
    ('Entertainment', 3000, 500, '<event_id>'),
    ('Cake', 800, 0, '<event_id>');
*/

