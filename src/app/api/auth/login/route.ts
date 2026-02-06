import { NextResponse } from "next/server";
import { loginWithEmail } from "@/lib/auth.service";
import { createJWT } from "@/lib/jwt";

export async function POST(req: Request) {
  try {
    console.log("LOGIN ROUTE HIT");

    const body = await req.json();
    console.log("REQUEST BODY:", body);

    const { loginId, password } = body;

    console.log("LOGIN ID:", loginId);
    console.log("PASSWORD PROVIDED:", !!password);

    const result = await loginWithEmail(loginId, password);

    console.log("LOGIN SERVICE RESULT:", result);

    const token = createJWT(result.userId.toString());
    console.log("JWT CREATED");

    const res = NextResponse.json({ success: true });

    res.cookies.set("auth", token, {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    console.log("COOKIE SET");

    return res;
  } catch (err: any) {
    console.error("LOGIN ERROR:", err.message);
    return NextResponse.json(
      { error: err.message },
      { status: 401 }
    );
  }
}
