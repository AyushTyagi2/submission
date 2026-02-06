import { spawn } from "child_process"
import path from "path"
import { writeFile } from "fs/promises"
import { randomUUID } from "crypto"



export function runOCR(imagePath: string): Promise<number> {
  return new Promise((resolve, reject) => {
    const scriptPath = path.join(
      process.cwd(),
      "backend",
      "calender.py" // ✅ EXACT filename
    );

    const py = spawn("python3", [scriptPath, imagePath]);

    let stdout = "";
    let stderr = "";

    py.stdout.on("data", (data) => {
      stdout += data.toString();
    });

    py.stderr.on("data", (data) => {
      stderr += data.toString();
    });

    py.on("close", (code) => {
      if (code !== 0) {
        reject(new Error(stderr || "OCR failed"));
        return;
      }

      const match = stdout.match(/INSERTED=(\d+)/);
      resolve(match ? Number(match[1]) : 0);
    });
  });
}


export async function saveImage(req: Request): Promise<string> {
  const formData = await req.formData()
  const file = formData.get("file") as File | null

  if (!file) {
    throw new Error("No file uploaded")
  }

  if (!file.type.startsWith("image/")) {
    throw new Error("Invalid file type")
  }

  const bytes = await file.arrayBuffer()
  const buffer = Buffer.from(bytes)

  const uploadDir = path.join(process.cwd(), "tmp")
  const filename = `${randomUUID()}.png`
  const filepath = path.join(uploadDir, filename)

  await writeFile(filepath, buffer)

  return filepath
}
