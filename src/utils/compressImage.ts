/**
 * Reduce una foto antes de subirla: máximo 1600 px de lado y JPEG al 80 %.
 * Una foto de celular de 4–8 MB queda en ~200–400 KB, suficiente como
 * evidencia y mucho más rápida de subir y de ver.
 *
 * Si el navegador no puede decodificar el formato (p. ej. HEIC fuera de
 * Safari) o la imagen ya es chica, devuelve el archivo original.
 */
export async function compressImage(
  file: File,
  maxSide = 1600,
  quality = 0.8,
  /** 'image/webp' conserva transparencia (logos); JPEG es más compatible para fotos. */
  type: 'image/jpeg' | 'image/webp' = 'image/jpeg',
): Promise<File> {
  // Algunos Android entregan fotos de galería sin tipo MIME: se intentan
  // decodificar igual, porque Storage solo acepta tipos de imagen conocidos.
  const sinTipo = file.type === '';
  if (!sinTipo && (!file.type.startsWith('image/') || file.type === 'image/gif' || file.type === 'image/svg+xml')) return file;
  if (!sinTipo && file.size < 300 * 1024) return file;

  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
    const width = Math.round(bitmap.width * scale);
    const height = Math.round(bitmap.height * scale);

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return file;
    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();

    const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, type, quality));
    // Algunos navegadores ignoran 'image/webp' y devuelven PNG: se acepta igual si es más chico.
    if (!blob || (!sinTipo && blob.size >= file.size)) return file;

    const ext = blob.type === 'image/webp' ? '.webp' : blob.type === 'image/png' ? '.png' : '.jpg';
    const name = file.name.replace(/\.[^.]+$/, '') + ext;
    return new File([blob], name, { type: blob.type, lastModified: Date.now() });
  } catch {
    return file;
  }
}
