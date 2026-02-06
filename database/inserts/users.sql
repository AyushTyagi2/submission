INSERT INTO users (
    login_id,
    password_hashed,
    email,
    first_name,
    last_name,
    role,
    person_id,
    created_by
)
VALUES (
    :login_id,
    :password_hashed,
    :email,
    :first_name,
    :last_name,
    :role,
    :person_id,
    :created_by
)
RETURNING id;
