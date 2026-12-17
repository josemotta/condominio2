export const PHOTO_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

export type PhotoFile = {
  type: string;
  size: number;
  name: string;
};

export type PhotoCheck =
  | { ok: true; file: PhotoFile | null }
  | { ok: false; message: string };

export function checkPhoto(file: PhotoFile | null): PhotoCheck {
  if (!file || file.size === 0) {
    return { ok: true, file: null };
  }

  const name = file.name.toLowerCase();
  const isHeic =
    file.type === "image/heic" ||
    file.type === "image/heif" ||
    name.endsWith(".heic") ||
    name.endsWith(".heif");

  if (isHeic) {
    return { ok: false, message: "Escolha outra imagem. HEIC não é aceito." };
  }

  if (!PHOTO_MIME_TYPES.includes(file.type as (typeof PHOTO_MIME_TYPES)[number])) {
    return { ok: false, message: "Escolha uma imagem JPEG, PNG ou WebP." };
  }

  if (file.size > MAX_PHOTO_BYTES) {
    return { ok: false, message: "A imagem passa de 5 MB. Escolha outra." };
  }

  return { ok: true, file };
}

export function photoExtension(type: string): "jpg" | "png" | "webp" | null {
  if (type === "image/jpeg") return "jpg";
  if (type === "image/png") return "png";
  if (type === "image/webp") return "webp";
  return null;
}
