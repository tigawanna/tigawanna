import type { Attachment } from "./types";

const MAX_EDGE = 1024;
const JPEG_QUALITY = 0.78;

/**
 * Downscales a dropped/picked photo before it goes into the collection.
 * Keeps the localStorage payload small enough for a useful number of images.
 */
export async function prepareImage(file: File): Promise<Pick<Attachment, "name" | "type" | "dataUrl">> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Only images can be attached.");
  }

  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas is unavailable in this browser.");
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return {
      name: file.name,
      type: "image/jpeg",
      dataUrl: canvas.toDataURL("image/jpeg", JPEG_QUALITY),
    };
  } finally {
    bitmap.close();
  }
}
