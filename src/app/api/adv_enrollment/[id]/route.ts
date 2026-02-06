import { NextResponse } from "next/server";
import { queryWithTimeout } from "@/lib/db";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);

    const raw = searchParams.get("instructorId");
    const instructorId = raw
      ? raw.slice(0, raw.indexOf("@") === -1 ? raw.length : raw.indexOf("@"))
      : null;

    console.log("Normalized instructorId:", instructorId);

    if (!instructorId) {
      return NextResponse.json(
        { error: "instructorId is required" },
        { status: 400 }
      );
    }

    const result = await queryWithTimeout(
      `
SELECT
    ce.id                          AS "enrollmentId",
    stu.login_id                   AS "studentId",
    CONCAT(stu.first_name, ' ', stu.last_name) AS "studentName",
    c.code                         AS "courseCode",
    c.title                        AS "courseName",
    co.acad_session                AS "semester",
    ce.enrolled_at::date           AS "enrollmentDate",
    ce.enrollment_type             AS "enrollmentType",
    ce.enrollment_status           AS "status"
FROM course_enrollments ce
JOIN users stu
  ON stu.id = ce.student_id
JOIN person p
  ON p.id = stu.person_id
JOIN batch_advisors ba
  ON ba.dept_name = p.dept_name
 AND ba.degree = p.degree
 AND ba.entry_year = p.year_of_entry
 AND ba.is_active = TRUE
JOIN users fa
  ON fa.id = ba.advisor_id
JOIN course_offerings co
  ON co.id = ce.course_offering_id
JOIN courses c
  ON c.id = co.course_id
WHERE
    fa.login_id = $1
    AND ce.enrollment_type = 'FADVAPPROVAL'
    AND ce.is_deleted = FALSE
    AND co.is_deleted = FALSE
ORDER BY ce.enrolled_at DESC;

      `,
      [instructorId]
    );

    return NextResponse.json(result.rows);
  } catch (err: any) {
    console.error(err);
    return NextResponse.json(
      { error: err.message },
      { status: 500 }
    );
  }
}
