import { NextResponse } from "next/server";
import { queryWithTimeout } from "@/lib/db";

export async function GET() {
  try {
    const result = await queryWithTimeout(`
      SELECT
    u.id,
    u.login_id,
    CONCAT(u.first_name, ' ', u.last_name) AS name,
    u.email,
    p.dept_name AS department,
    COUNT(DISTINCT co.id) AS courses_assigned
FROM users u
JOIN person p ON p.id = u.person_id AND p.is_deleted = FALSE
LEFT JOIN course_instructors ci
  ON ci.instructor_id = u.id
 AND ci.is_deleted = FALSE
LEFT JOIN course_offerings co
  ON co.id = ci.offering_id
 AND co.is_deleted = FALSE
WHERE u.role = 'FAC'
  AND u.is_deleted = FALSE
GROUP BY u.id, p.dept_name
ORDER BY u.login_id;


    `);

    return NextResponse.json(result.rows);
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to fetch courses" },
      { status: 500 }
    );
  }
}
