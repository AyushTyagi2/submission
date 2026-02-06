// app/api/instructor_enroll/[id]/accept/route.ts
import { NextResponse } from "next/server";
import { queryWithTimeout } from "@/lib/db";
import { sendStatusMail } from "@/src/app/lib/email";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: enrollmentId } = await context.params;

    const result = await queryWithTimeout(
      `
      UPDATE course_enrollments ce
SET
  enrollment_type = 'FADVAPPROVAL',
  updated_at = NOW()
FROM users stu,
     course_offerings co,
     courses c
WHERE
  ce.id = $1
  AND ce.enrollment_type = 'INSAPPROVAL'
  AND ce.is_deleted = FALSE
  AND ce.student_id = stu.id
  AND ce.course_offering_id = co.id
  AND co.course_id = c.id
RETURNING
  stu.email AS student_email,
  CONCAT(stu.first_name, ' ', stu.last_name) AS student_name,
  c.code AS course_code,
  c.title AS course_title;

      `,
      [enrollmentId]
    );

    if (result.rows.length === 0) {
      return NextResponse.json({ error: "Invalid enrollment" }, { status: 404 });
    }

    const {
      student_email,
      student_name,
      course_code,
      course_title,
    } = result.rows[0];

    const normalizedEmail = student_email.toLowerCase();

    await sendStatusMail({
      to: normalizedEmail,
      author: student_name,
      course: `${course_code} - ${course_title}`,
      status: "Faculty Advisor Approval Pending",
    });

    return NextResponse.json({
      success: true,
      message: "Enrollment approved successfully",
      data: result.rows[0],
    });
  } catch (err: any) {
    console.error("Error approving enrollment:", err);
    return NextResponse.json(
      { error: err.message || "Failed to approve enrollment" },
      { status: 500 }
    );
  }
}