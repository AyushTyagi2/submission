import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET!;

export function middleware(req: NextRequest) {
  const token = req.cookies.get("auth")?.value;

  if (!token) {
    return NextResponse.redirect(
      new URL("/login", req.url)
    );
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET) as {
      sub: string;
      role?: string;
      exp: number;
    };

    // (Optional) You could attach headers if needed later
    // req.headers.set("x-user-id", payload.sub);

    return NextResponse.next();
  } catch {
    // ❌ Expired / tampered token
    return NextResponse.redirect(
      new URL("/login", req.url)
    );
  }
}

/**
 * Apply middleware ONLY to protected routes
 */
export const config = {
  matcher: [
    "/dashboard/:path*",
    "/api/protected/:path*"
  ],
};
