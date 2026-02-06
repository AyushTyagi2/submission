import { NextResponse } from "next/server";
import { queryWithTimeout } from "@/lib/db";
import crypto from "crypto";
import { sendOtpMail } from "../../../../lib/email";

function generateOtp() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function POST(req: Request) {
  const { loginId } = await req.json();

  if (!loginId) {
    return NextResponse.json({ error: "loginId required" }, { status: 400 });
  }

  // Find user
  const userRes = await queryWithTimeout(
    `SELECT id, email FROM users WHERE login_id = $1 OR email = $1`,
    [loginId.toLowerCase()]
  );

  if (userRes.rowCount === 0) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const user = userRes.rows[0];

  // Generate OTP
  const otp = generateOtp();
  const otpHash = crypto.createHash("sha256").update(otp).digest("hex");
  const expires = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

  // Invalidate old OTPs
  await queryWithTimeout(
    `UPDATE login_otps SET used = true WHERE user_id = $1`,
    [user.id]
  );

  // Store OTP
  await queryWithTimeout(
    `
    INSERT INTO login_otps (user_id, otp_hash, expires_at)
    VALUES ($1, $2, $3)
    `,
    [user.id, otpHash, expires]
  );

  // Send email
  await sendOtpMail({
    to: user.email,
    otp,
  });

  return NextResponse.json({ success: true });
}
