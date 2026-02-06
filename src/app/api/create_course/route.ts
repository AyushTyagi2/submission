import { NextResponse } from "next/server";
import { queryWithTimeout } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const {
      code,
      name,
      credits,
      department,
      semester,
      description,
    } = body;

    if (!code || !name || !credits) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // 1️⃣ Insert into courses
    const courseResult = await queryWithTimeout(
      `
      INSERT INTO courses (
        code,
        title,
        credits,
        status,
        created_by
      )
      VALUES ($1, $2, $3, 'AC', 'ui')
      RETURNING id;
      `,
      [code, name, credits]
    );

    const courseId = courseResult.rows[0].id;

    // 2️⃣ Optional: create offering
    await queryWithTimeout(
      `
      INSERT INTO course_offerings (
        acad_session,
        course_id,
        dept_name,
        created_by
      )
      VALUES ($1, $2, $3, 'ui');
      `,
      ["2025-26", courseId, department]
    );

    return NextResponse.json(
      { id: courseId },
      { status: 201 }
    );
  } catch (err: any) {
    console.error(err);
    return NextResponse.json(
      { error: err.message },
      { status: 500 }
    );
  }
}
