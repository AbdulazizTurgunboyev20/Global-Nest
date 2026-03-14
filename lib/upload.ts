/**
 * Cloud image upload: Cloudinary (primary), or local fallback.
 * Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET for cloud.
 */
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { v4 as uuidv4 } from "uuid";

export type UploadResult = { url: string; provider: "cloudinary" | "local" };

export async function uploadImage(buffer: Buffer, mimeType: string, originalName?: string): Promise<UploadResult> {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (cloudName && apiKey && apiSecret) {
    try {
      const { v2: cloudinary } = await import("cloudinary");
      cloudinary.config({ cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret });
      const dataUri = `data:${mimeType || "image/jpeg"};base64,${buffer.toString("base64")}`;
      const result = await cloudinary.uploader.upload(dataUri, {
        folder: "globalnest",
        resource_type: "image",
      });
      return { url: result.secure_url, provider: "cloudinary" };
    } catch (e) {
      console.error("Cloudinary upload failed, falling back to local:", e);
    }
  }

  const dir = path.join(process.cwd(), "public", "uploads");
  await mkdir(dir, { recursive: true });
  const name = `${uuidv4()}${path.extname(originalName || ".jpg") || ".jpg"}`;
  const filePath = path.join(dir, name);
  await writeFile(filePath, buffer);
  return { url: `/uploads/${name}`, provider: "local" };
}
