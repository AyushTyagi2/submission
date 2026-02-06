import { NextResponse } from "next/server";
import { queryWithTimeout } from "@/lib/db";

export async function GET() {
  try {
    const result = await queryWithTimeout(`
      SELECT
        c.id,
        c.code,
        c.title AS name,
        c.credits,
        c.status AS type,
        co.acad_session AS semester,
        co.dept_name AS department,
        c.objectives AS description
      FROM courses c
      LEFT JOIN course_offerings co
        ON co.course_id = c.id
       AND co.is_deleted = FALSE
      WHERE c.is_deleted = FALSE
      ORDER BY c.code;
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
