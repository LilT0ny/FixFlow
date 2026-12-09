// src/services/StorageService.ts
import { supabase } from '../lib/supabase';
import { AuthService } from './SaaSAuthService';
import { compressImage } from '../utils/compressImage';

const STORAGE_BUCKET = 'evidencias';

/**
 * Convención de path: {tenant_id}/{archivo} — las policies de storage
 * solo permiten subir/borrar dentro de la carpeta del propio taller.
 */
function tenantFolder(): string {
  const tenantId = AuthService.getCurrentTenantId();
  if (!tenantId) throw new Error('Sesión sin taller activo: no se puede subir archivos');
  return tenantId;
}

/**
 * El bucket `evidencias` es privado: en la base se guarda la RUTA del archivo
 * (`{tenant_id}/...`), no una URL. Para mostrar una foto se pide una URL
 * firmada temporal con `getPhotoDisplayUrls`. Las referencias antiguas con
 * URL pública siguen funcionando porque `photoPath` extrae la ruta de ellas.
 */
const SIGNED_URL_TTL_SECONDS = 60 * 60;

/** Ruta dentro del bucket, o null si la referencia no es de Storage (base64, blob). */
export function photoPath(ref: string): string | null {
  if (!ref || ref.startsWith('data:') || ref.startsWith('blob:')) return null;
  if (!/^https?:\/\//i.test(ref)) return ref;
  const marker = `/${STORAGE_BUCKET}/`;
  const idx = ref.indexOf(marker);
  if (idx < 0) return null;
  const path = ref.slice(idx + marker.length).split('?')[0];
  try {
    return decodeURIComponent(path);
  } catch {
    return path;
  }
}

/**
 * Devuelve, para cada referencia, una URL que se puede usar en <img>.
 * Las rutas de Storage se firman por una hora; el resto se devuelve igual.
 */
export const getPhotoDisplayUrls = async (refs: string[]): Promise<Record<string, string>> => {
  const result: Record<string, string> = {};
  const byPath = new Map<string, string[]>();

  for (const ref of refs) {
    const path = photoPath(ref);
    if (!path) {
      result[ref] = ref;
      continue;
    }
    byPath.set(path, [...(byPath.get(path) ?? []), ref]);
  }
  if (byPath.size === 0) return result;

  const { data, error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .createSignedUrls([...byPath.keys()], SIGNED_URL_TTL_SECONDS);

  if (error) {
    console.error('Error firmando URLs de evidencias:', error);
    return result;
  }
  for (const item of data ?? []) {
    if (!item.path || !item.signedUrl) continue;
    for (const ref of byPath.get(item.path) ?? []) result[ref] = item.signedUrl;
  }
  return result;
};

/**
 * Sube una imagen a Supabase Storage y devuelve su ruta dentro del bucket
 * (lo que se guarda en `fotos_evidencia.url_foto`).
 */
export const uploadPhoto = async (original: File, orderId?: string, stage?: string): Promise<string> => {
  const file = await compressImage(original);
  const timestamp = Date.now();
  const randomId = Math.random().toString(36).substring(2, 8);
  const extension = file.name.split('.').pop() || 'jpg';
  const fileName = `${tenantFolder()}/${orderId || 'temp'}_${stage || 'general'}_${timestamp}_${randomId}.${extension}`;

  const { error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(fileName, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: file.type,
    });

  if (error) {
    console.error('Error uploading to Supabase Storage:', error);
    throw new Error(`Error al subir la foto: ${error.message}`);
  }

  return fileName;
};

/**
 * Sube múltiples fotos a Supabase Storage
 */
export const uploadPhotos = async (files: File[], orderId?: string): Promise<string[]> => {
  const urls: string[] = [];

  for (const file of files) {
    const url = await uploadPhoto(file, orderId);
    urls.push(url);
  }

  return urls;
};

/**
 * Elimina una foto de Supabase Storage a partir de su referencia
 * (ruta o URL antigua). El path incluye la carpeta del tenant.
 */
export const deletePhoto = async (photoRef: string): Promise<void> => {
  const filePath = photoPath(photoRef);

  if (!filePath) {
    console.warn('La foto no está en Storage (base64 u origen desconocido)');
    return;
  }

  const { error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .remove([filePath]);

  if (error) {
    console.error('Error deleting from Supabase Storage:', error);
    throw new Error(`Error al eliminar la foto: ${error.message}`);
  }
};

/**
 * Elimina múltiples fotos de Supabase Storage
 */
export const deletePhotos = async (photoUrls: string[]): Promise<void> => {
  for (const url of photoUrls) {
    await deletePhoto(url);
  }
};

/**
 * Verifica si el bucket de almacenamiento existe y está accesible
 */
export const checkStorageBucket = async (): Promise<boolean> => {
  try {
    const { error } = await supabase.storage
      .from(STORAGE_BUCKET)
      .list(tenantFolder(), { limit: 1 });

    if (error) {
      console.warn('Storage bucket not accessible:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.warn('Storage bucket check failed:', error);
    return false;
  }
};


