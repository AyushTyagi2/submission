import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyJWT } from "@/lib/jwt";
import { queryWithTimeout } from "@/lib/db";

export async function GET() {
  // ✅ cookies() is async
  const cookieStore = await cookies();
  const token = cookieStore.get("auth")?.value;

  if (!token) {
    return NextResponse.json(
      { error: "Not authenticated" },
      { status: 401 }
    );
  }

  try {
    const payload = verifyJWT(token);
    const userUuid = payload.sub;

    const result = await queryWithTimeout(
      `
      SELECT
        uuid,
        login_id,
        email,
        first_name,
        last_name,
        role
      FROM users
      WHERE uuid = $1
        AND is_deleted = FALSE
      LIMIT 1
      `,
      [userUuid]
    );

    if (result.rowCount === 0) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(result.rows[0]);
  } catch (err) {
    return NextResponse.json(
      { error: "Invalid session" },
      { status: 401 }
    );
  }
}

//import bcrypt from "bcryptjs";
//
//const hash = await bcrypt.hash("test1234", 10);
//console.log(hash);
//$2b$10$wOTDhB8ECMXlzlg5cnDuR.ojTRpFhUW38IXIkj5NBDjXLTYtJYTpi
//$2b$10$wOTDhB8ECMXlzlg5cnDuR.ojTRpFhUW38IXIkj5NBDjXLTYtJYTpi