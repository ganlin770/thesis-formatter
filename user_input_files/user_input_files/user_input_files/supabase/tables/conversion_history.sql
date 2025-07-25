CREATE TABLE conversion_history (
    id BIGSERIAL PRIMARY KEY,
    user_id UUID NOT NULL,
    document_id BIGINT NOT NULL,
    conversion_job_id BIGINT NOT NULL,
    action_type TEXT NOT NULL,
    details JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);