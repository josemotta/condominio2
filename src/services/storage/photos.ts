import "server-only";
import { createServiceClient } from "@/lib/supabase/service";
import { logDataError } from "@/lib/errors";
import { checkPhoto, photoExtension } from "@/lib/validation/photo";

const BUCKET = "occurrence-photos";

export async function uploadOccurrencePhoto(
  file: File,
): Promise<{ ok: true; path: string } | { ok: false; message: string }> {
  const checked = checkPhoto({ type: file.type, size: file.size, name: file.name });
  if (!checked.ok) return checked;
  if (!checked.file) {
    return { ok: false, message: "Escolha uma imagem JPEG, PNG ou WebP." };
  }

  const extension = photoExtension(file.type);
  if (!extension) {
    return { ok: false, message: "Escolha uma imagem JPEG, PNG ou WebP." };
  }

  const path = `photos/${crypto.randomUUID()}.${extension}`;
  const supabase = createServiceClient();
  const bytes = new Uint8Array(await file.arrayBuffer());
  const { error } = await supabase.storage.from(BUCKET).upload(path, bytes, {
    contentType: file.type,
    upsert: false,
  });

  if (error) {
    logDataError(error);
    return { ok: false, message: "Não foi possível guardar a foto. Escolha outra imagem." };
  }
  return { ok: true, path };
}

export async function removeOccurrencePhoto(path: string) {
  const supabase = createServiceClient();
  const { error } = await supabase.storage.from(BUCKET).remove([path]);
  if (error) logDataError(error);
}

export async function signedPhotoUrl(
  path: string | null,
): Promise<{ url: string | null; unavailable: boolean }> {
  if (!path) return { url: null, unavailable: false };
  const supabase = createServiceClient();
  const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(path, 60 * 60);
  if (error || !data?.signedUrl) {
    if (error) logDataError(error);
    return { url: null, unavailable: true };
  }
  return { url: data.signedUrl, unavailable: false };
}
