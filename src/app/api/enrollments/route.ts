import { NextResponse } from "next/server";
import { queryWithTimeout } from "@/lib/db";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const raw = searchParams.get("studentId");
    const studentId = raw
  ? raw.slice(0, raw.indexOf("@") === -1 ? raw.length : raw.indexOf("@"))
  : null;
    console.log("Normalized studentId", studentId);

    if (!studentId) {
      return NextResponse.json(
        { error: "studentId is required" },
        { status: 400 }
      );
    }

    const result = await queryWithTimeout(
      `
      SELECT
        ce.id,
        u.login_id              AS "studentId",
        CONCAT(u.first_name, ' ', u.last_name) AS "studentName",
        c.code                  AS "courseCode",
        c.title                 AS "courseName",
        co.acad_session         AS "semester",
        ce.enrolled_at::date    AS "enrollmentDate",
        ce.enrollment_status    AS "status",
        c.credits              AS "credits",
        ce.grade
      FROM course_enrollments ce
      JOIN users u ON u.id = ce.student_id
      JOIN course_offerings co ON co.id = ce.course_offering_id
      JOIN courses c ON c.id = co.course_id
      WHERE
        ce.is_deleted = FALSE
        AND u.login_id = $1
      ORDER BY ce.enrolled_at DESC;
      `,
      [studentId]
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
