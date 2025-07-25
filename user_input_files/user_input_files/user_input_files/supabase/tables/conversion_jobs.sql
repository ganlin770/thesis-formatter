CREATE TABLE conversion_jobs (
    id BIGSERIAL PRIMARY KEY,
    user_id UUID NOT NULL,
    document_id BIGINT NOT NULL,
    template_id BIGINT,
    job_status TEXT DEFAULT 'pending',
    progress INTEGER DEFAULT 0,
    error_message TEXT,
    result_file_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    completed_at TIMESTAMP WITH TIME ZONE
);