import * as fs from 'fs';
import * as path from 'path';
import { supabase, isSupabaseConfigured } from './supabaseClient';

export const BUCKET_NAME = 'naac-documents';

export interface StorageUploadResult {
  success: boolean;
  fileUrl: string;
  storageEngine: 'Supabase Storage' | 'Local Disk Storage';
  bucketPath: string;
  error?: string;
}

/**
 * Uploads a file buffer to Supabase Storage bucket ('naac-documents')
 * with fallback to local disk storage (/public/uploads) if bucket doesn't exist yet.
 */
export async function uploadFileToBucket(
  fileBuffer: Buffer | Uint8Array,
  bucketPath: string,
  contentType: string = 'application/pdf'
): Promise<StorageUploadResult> {
  // Normalize path
  const cleanPath = bucketPath.replace(/\\/g, '/');

  // 1. Attempt upload to Supabase Storage
  if (isSupabaseConfigured() && supabase) {
    try {
      const { data, error } = await supabase.storage
        .from(BUCKET_NAME)
        .upload(cleanPath, fileBuffer, {
          contentType,
          upsert: true
        });

      if (!error && data) {
        // Retrieve public URL from Supabase
        const { data: urlData } = supabase.storage
          .from(BUCKET_NAME)
          .getPublicUrl(cleanPath);

        return {
          success: true,
          fileUrl: urlData.publicUrl,
          storageEngine: 'Supabase Storage',
          bucketPath: cleanPath
        };
      } else {
        console.warn(`Supabase Storage upload returned: ${error?.message || 'Unknown error'}. Falling back to local disk.`);
      }
    } catch (err: any) {
      console.warn(`Supabase Storage exception: ${err.message}. Falling back to local disk.`);
    }
  }

  // 2. Fallback to Local Disk Storage (saved in public/uploads locally, or /tmp/uploads on Vercel)
  try {
    const localUploadsDir = process.env.VERCEL
      ? path.join('/tmp', 'uploads')
      : path.join(process.cwd(), 'public', 'uploads');
    const targetFilePath = path.join(localUploadsDir, cleanPath);
    const targetDir = path.dirname(targetFilePath);

    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true });
    }

    fs.writeFileSync(targetFilePath, Buffer.from(fileBuffer));

    return {
      success: true,
      fileUrl: `/uploads/${cleanPath}`,
      storageEngine: 'Local Disk Storage',
      bucketPath: cleanPath
    };
  } catch (diskErr: any) {
    console.error('Failed to save file to local disk fallback:', diskErr);
    return {
      success: false,
      fileUrl: '',
      storageEngine: 'Local Disk Storage',
      bucketPath: cleanPath,
      error: diskErr.message
    };
  }
}

/**
 * Deletes a file from Supabase Storage and/or local disk
 */
export async function deleteFileFromBucket(bucketPath: string): Promise<boolean> {
  const cleanPath = bucketPath.replace(/\\/g, '/');

  // Supabase Storage cleanup
  if (isSupabaseConfigured() && supabase) {
    try {
      await supabase.storage.from(BUCKET_NAME).remove([cleanPath]);
    } catch {
      // ignore
    }
  }

  // Local disk cleanup
  try {
    const localFilePath = path.join(process.cwd(), 'public', 'uploads', cleanPath);
    if (fs.existsSync(localFilePath)) {
      fs.unlinkSync(localFilePath);
    }
  } catch {
    // ignore
  }

  return true;
}
