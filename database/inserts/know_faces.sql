INSERT INTO known_faces (
    user_id,
    face_encoding,
    photo_path,
    created_by
)
VALUES (
    :user_id,
    :face_encoding,
    :photo_path,
    :created_by
)
RETURNING id;
