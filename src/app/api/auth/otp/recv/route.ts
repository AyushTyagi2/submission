import { NextResponse } from "next/server";
import crypto from "crypto";
import { queryWithTimeout } from "@/lib/db";
import  {createJwtAndSetCookie}  from "@/lib/jwt";

export async function POST(req: Request) {
  const { loginId, otp } = await req.json();

  if (!loginId || !otp) {
    return NextResponse.json(
      { error: "loginId and otp required" },
      { status: 400 }
    );
  }

  // 1. Find user
  const userRes = await queryWithTimeout(
    `SELECT id, uuid, role, is_locked
     FROM users
     WHERE login_id = $1 OR email = $1`,
    [loginId.toLowerCase()]
  );

  if (userRes.rowCount === 0) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const user = userRes.rows[0];

  if (user.is_locked) {
    return NextResponse.json(
      { error: "Account locked" },
      { status: 403 }
    );
  }

  // 2. Get latest valid OTP
  const otpRes = await queryWithTimeout(
    `
    SELECT id, otp_hash
    FROM login_otps
    WHERE user_id = $1
      AND used = false
      AND expires_at > now()
    ORDER BY created_at DESC
    LIMIT 1
    `,
    [user.id]
  );

  if (otpRes.rowCount === 0) {
    return NextResponse.json(
      { error: "OTP expired or not found" },
      { status: 400 }
    );
  }

  const record = otpRes.rows[0];

  // 3. Hash user OTP
  const providedHash = crypto
    .createHash("sha256")
    .update(otp)
    .digest("hex");

  // 4. Compare
  if (providedHash !== record.otp_hash) {
    return NextResponse.json(
      { error: "Invalid OTP" },
      { status: 401 }
    );
  }

  // 5. Mark OTP as used
  await queryWithTimeout(
    `UPDATE login_otps SET used = true WHERE id = $1`,
    [record.id]
  );

  // 6. Reset login failures
  await queryWithTimeout(
    `
    UPDATE users
    SET failed_login_attempts = 0,
        last_login_at = now()
    WHERE id = $1
    `,
    [user.id]
  );

  // 7. Issue JWT cookie (same as password login)
  const res = NextResponse.json({ success: true });
  await createJwtAndSetCookie(res, user.uuid, user.role);

  return res;
}
