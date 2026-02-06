INSERT INTO user_documents (
    user_id,
    category,
    description,
    file_name,
    file_path,
    file_size,
    mime_type,
    created_by
)
VALUES (
    :user_id,
    :category,
    :description,
    :file_name,
    :file_path,
    :file_size,
    :mime_type,
    :created_by
)
RETURNING id;
