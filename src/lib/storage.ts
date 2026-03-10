/**
 * All image upload and signed URL logic. No duplicated signed-url code elsewhere.
 */

import { v4 as uuidv4 } from "uuid";
import { File } from "expo-file-system";
import { supabase } from "./supabase";

const BUCKET = "closet";

/**
 * Upload a clothing image to Storage at path: {userId}/{uuid}.jpg
 * @param localUri - file:// URI from ImagePicker
 * @param userId - Supabase user id
 * @returns storage path (e.g. "userId/uuid.jpg") or null on failure
 */
export async function uploadClothingImageAsync(
  localUri: string,
  userId: string
): Promise<string | null> {
  const ext = "jpg";
  const name = `${userId}/${uuidv4()}.${ext}`;

  const file = new File(localUri);
  const arr = await file.arrayBuffer();

  const { error } = await supabase.storage.from(BUCKET).upload(name, arr, {
    contentType: `image/${ext}`,
    upsert: false,
  });

  if (error) return null;
  return name;
}

/**
 * Get a signed URL for an image in the closet bucket.
 * @param path - storage path (e.g. from clothing_items.image_path)
 * @param expiresIn - seconds (default 24 hours)
 */
export async function getSignedImageUrl(
  path: string | null,
  expiresIn: number = 86400
): Promise<string | null> {
  if (!path) return null;
  const { data, error } = await supabase.storage
    .from(BUCKET)
    .createSignedUrl(path, expiresIn);
  if (error || !data?.signedUrl) return null;
  return data.signedUrl;
}

/**
 * Delete an image from the closet bucket. Use when removing a clothing item.
 */
export async function deleteImage(path: string | null): Promise<boolean> {
  if (!path) return true;
  const { error } = await supabase.storage.from(BUCKET).remove([path]);
  return !error;
}

/**
 * Delete all storage objects for a user (closet/{userId}/*). Use before deleting the auth user.
 */
export async function deleteAllImagesForUser(userId: string): Promise<void> {
  const { data: files, error: listError } = await supabase.storage
    .from(BUCKET)
    .list(userId);

  if (listError || !files?.length) return;

  const paths = files.map((f) => `${userId}/${f.name}`);
  const batchSize = 100;
  for (let i = 0; i < paths.length; i += batchSize) {
    const chunk = paths.slice(i, i + batchSize);
    await supabase.storage.from(BUCKET).remove(chunk);
  }
}
