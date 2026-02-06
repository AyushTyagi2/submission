INSERT INTO batch_advisors (
    user_id,
    year_of_entry,
    for_degree,
    created_by
)
VALUES (
    :user_id,
    :year_of_entry,
    :for_degree,
    :created_by
)
RETURNING id;
