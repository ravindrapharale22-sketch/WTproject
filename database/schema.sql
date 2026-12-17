-- Optional PostgreSQL reference schema. FreshTray runs on MongoDB, not SQL.
CREATE TABLE users (
 id UUID PRIMARY KEY, login TEXT NOT NULL UNIQUE, name TEXT NOT NULL,
 role TEXT NOT NULL CHECK(role IN ('student','parent','teacher','kitchen','admin')),
 class_name TEXT NOT NULL DEFAULT '', active BOOLEAN NOT NULL DEFAULT TRUE,
 password_hash TEXT NOT NULL, created_at TIMESTAMPTZ NOT NULL, provenance TEXT
);
CREATE TABLE student_profiles (
 id UUID PRIMARY KEY, student_id UUID NOT NULL UNIQUE REFERENCES users(id),
 parent_id UUID REFERENCES users(id), allergens JSONB NOT NULL DEFAULT '[]',
 preferences TEXT NOT NULL DEFAULT '', updated_at TIMESTAMPTZ, created_at TIMESTAMPTZ, provenance TEXT
);
CREATE TABLE meals (
 id UUID PRIMARY KEY, date DATE NOT NULL, type TEXT NOT NULL CHECK(type IN ('Breakfast','Lunch','Dinner')),
 week_start DATE, title TEXT NOT NULL, ingredients JSONB NOT NULL, allergens JSONB NOT NULL,
 allergens_reviewed BOOLEAN NOT NULL DEFAULT FALSE, description TEXT DEFAULT '',
 status TEXT NOT NULL CHECK(status IN ('Planned','Preparing','Ready','Served')),
 nutrition TEXT DEFAULT '', created_at TIMESTAMPTZ NOT NULL, provenance TEXT,
 UNIQUE(date,type)
);
CREATE TABLE feedback (
 id UUID PRIMARY KEY, student_id UUID NOT NULL REFERENCES users(id), meal_id UUID NOT NULL REFERENCES meals(id),
 ratings JSONB NOT NULL, average NUMERIC(4,2) NOT NULL CHECK(average BETWEEN 1 AND 5),
 comment TEXT DEFAULT '', created_at TIMESTAMPTZ NOT NULL, provenance TEXT, UNIQUE(student_id,meal_id)
);
CREATE TABLE complaints (
 id UUID PRIMARY KEY, author_id UUID NOT NULL REFERENCES users(id), category TEXT NOT NULL,
 subject TEXT NOT NULL, description TEXT NOT NULL, priority TEXT NOT NULL,
 status TEXT NOT NULL, response TEXT DEFAULT '', updated_by_role TEXT,
 updated_at TIMESTAMPTZ, created_at TIMESTAMPTZ NOT NULL
);
CREATE TABLE nutrition_resources (
 id UUID PRIMARY KEY, title TEXT NOT NULL, category TEXT NOT NULL, sources JSONB NOT NULL,
 benefit TEXT NOT NULL, body TEXT NOT NULL, meal_tip TEXT, reference TEXT,
 created_at TIMESTAMPTZ NOT NULL
);
CREATE TABLE notifications (
 id UUID PRIMARY KEY, title TEXT NOT NULL, message TEXT NOT NULL, target TEXT NOT NULL,
 user_id UUID REFERENCES users(id), read_by JSONB NOT NULL DEFAULT '[]',
 created_at TIMESTAMPTZ NOT NULL
);
