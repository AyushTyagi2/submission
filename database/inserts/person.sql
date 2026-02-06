INSERT INTO person (
    org_id,
    gender,
    dept_name,
    year_of_entry,
    degree,
    category,
    current_status,
    date_of_birth,
    phone,
    address,
    created_by
)
VALUES (
    :org_id,
    :gender,
    :dept_name,
    :year_of_entry,
    :degree,
    :category,
    :current_status,
    :date_of_birth,
    :phone,
    :address,
    :created_by
)
RETURNING id;
