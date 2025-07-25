CREATE TABLE user_configurations (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id TEXT,
    title TEXT,
    author TEXT,
    student_id TEXT,
    major TEXT,
    supervisor TEXT,
    university TEXT DEFAULT '江西财经大学',
    college TEXT DEFAULT '现代经济管理学院',
    completion_date DATE,
    keywords TEXT,
    abstract TEXT,
    abstract_en TEXT,
    keywords_en TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);