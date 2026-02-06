// C:\Dev\dep26\src\app\api\tt\route.ts

import { NextResponse } from "next/server";
import { execFile } from "child_process";
import path from "path";
import fs from "fs";

export const runtime = "nodejs";

// ---- CONFIG ----
const PYTHON_PATH = "python3"; // try "python3" if this fails
const PY_SCRIPT = path.resolve("C:/Dev/dep26/backend/timetable.py");

// ---- HELPER ----
function runPython(courses: string[]) {
  return new Promise<any>((resolve, reject) => {
    console.log("🟡 [PY] Command:");
    console.log(
      PYTHON_PATH,
      PY_SCRIPT,
      "--courses",
      courses.join(",")
    );

    execFile(
      PYTHON_PATH,
      [
        PY_SCRIPT,
        "--courses",
        courses.join(","),
      ],
      { maxBuffer: 10 * 1024 * 1024 },
      (err, stdout, stderr) => {
        console.log("🟢 [PY] stdout:");
        console.log(stdout);

        if (stderr) {
          console.warn("🟠 [PY] stderr:");
          console.warn(stderr);
        }

        if (err) {
          console.error("🔴 [PY] execFile error:");
          console.error(err);
          return reject(
            new Error(`Python failed: ${err.message}`)
          );
        }

        try {
          resolve(JSON.parse(stdout));
        } catch {
          reject(
            new Error(`Python output is not valid JSON:\n${stdout}`)
          );
        }
      }
    );
  });
}

// ---- API ----
export async function GET(req: Request) {
  console.log("🟣 [API] Incoming request:", req.url);

  const { searchParams } = new URL(req.url);

  const rawListA = searchParams.get("courses");
  console.log("🟣 [API] Raw listA param:", rawListA);

  const listA = rawListA
    ?.split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  console.log("🟣 [API] Parsed listA:", listA);

  if (!listA?.length) {
    console.warn("⚠️ [API] listA missing or empty");
    return NextResponse.json(
      { error: "Provide listA as query param" },
      { status: 400 }
    );
  }

  console.log("🟣 [API] Python script path:", PY_SCRIPT);

  if (!fs.existsSync(PY_SCRIPT)) {
    console.error("🔴 [API] Python script NOT FOUND");
    return NextResponse.json(
      { error: `Python script not found at ${PY_SCRIPT}` },
      { status: 500 }
    );
  }

  try {
    const result = await runPython(listA);
    console.log("🟢 [API] Python returned successfully");
    return NextResponse.json(result);
  } catch (err: any) {
    console.error("🔴 [API] runPython failed:");
    console.error(err);
    return NextResponse.json(
      { error: err.message },
      { status: 500 }
    );
  }
}
