import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyJWT } from "@/lib/jwt";
import { queryWithTimeout } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const { courseCode, acadSession, section, enrollmentType } =
      await req.json();

    if (!courseCode || !acadSession || !section) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // 1️⃣ Authenticate user
    const token = cookies().get("auth")?.value;
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const payload = verifyJWT(token);
    const userId = payload.userId;

    // 2️⃣ Single atomic insert
    const result = await queryWithTimeout(
      `
      INSERT INTO course_enrollments (
        course_offering_id,
        student_id,
        enrollment_type,
        enrollment_status,
        created_by
      )
      SELECT
        co.id,
        u.id,
        $4,
        'ACTIVE',
        'api'
      FROM course_offerings co
      JOIN courses c ON c.id = co.course_id
      JOIN users u ON u.id = $1
      WHERE
        c.code = $2
        AND co.acad_session = $3
      RETURNING id, uuid;
      `,
      [
        userId,        // $1
        courseCode,    // $2
        "2023-24",   // $3
        enrollmentType ?? "REGULAR", // $4
                // $5
      ]
    );

    if (result.rowCount === 0) {
      return NextResponse.json(
        { error: "Invalid course offering" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        enrollmentId: result.rows[0].id,
        uuid: result.rows[0].uuid,
      },
      { status: 201 }
    );
  } catch (err: any) {
    // Unique constraint violation
    if (err.code === "23505") {
      return NextResponse.json(
        { error: "Already enrolled in this course" },
        { status: 409 }
      );
    }

    console.error(err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
