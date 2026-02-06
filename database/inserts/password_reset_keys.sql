INSERT INTO password_reset_keys (
    login_id,
    reset_key,
    expires_at,
    created_by
)
VALUES (
    :login_id,
    :reset_key,
    NOW() + INTERVAL '30 minutes',
    :created_by
)
RETURNING id;
