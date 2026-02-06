import { runOCR, saveImage } from "../../../../lib/orcwrapper";

export async function POST(req) {
    const imagePath = await saveImage(req)
    await runOCR(imagePath)

return Response.json({ success: true })

  
}

