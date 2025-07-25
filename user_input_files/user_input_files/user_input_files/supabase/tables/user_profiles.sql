CREATE TABLE user_profiles (
    id UUID PRIMARY KEY,
    username TEXT,
    full_name TEXT,
    university TEXT,
    major TEXT,
    student_id TEXT,
    email TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);