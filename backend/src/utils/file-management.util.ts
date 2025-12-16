import { existsSync, mkdirSync, writeFileSync, rmSync, copyFileSync } from 'node:fs';
import { rm } from 'node:fs/promises';
import path from 'node:path';

export abstract class FileManager {
  /**
   * Fungsi Upload File
   * @param {string} file_folder_path lokasi upload file dengan format /uploads/{file_folder_path}/{filename}
   * @param {File} file file yang mau diupload
   */
  static async upload(file_folder_path: string, file: File) {
    let cleaned = path.parse(file.name).name.replaceAll(/[^\w -]/g, '');
    cleaned = cleaned.replaceAll(/\s+/g, '_');

    const timestamp = Date.now();
    const newFileName = `${cleaned}_${timestamp}`;
    const newFilePath = `uploads/${file_folder_path}/${newFileName}${path.extname(file.name)}`;
    const fullPath = path.join(process.cwd(), newFilePath);

    // Pastikan folder tujuan ada
    mkdirSync(path.dirname(fullPath), { recursive: true });

    // Di Node, objek File yang datang dari multer punya properti buffer
    // Kita prioritaskan buffer; jika tidak ada, fallback ke Bun.write bila tersedia
    // @ts-expect-error - akses properti buffer dari tipe File milik Node/multer
    const anyFile: any = file;

    if (anyFile?.buffer) {
      writeFileSync(fullPath, anyFile.buffer);
    } else if (typeof anyFile?.arrayBuffer === 'function') {
      // Jika yang diterima adalah File/Blob (misal dari Bun / fetch), gunakan arrayBuffer
      const buf = Buffer.from(await anyFile.arrayBuffer());
      writeFileSync(fullPath, buf);
    } else if (anyFile?.path && existsSync(anyFile.path)) {
      // Jika menggunakan diskStorage multer (punya path di filesystem)
      copyFileSync(anyFile.path, fullPath);
    } else if (typeof globalThis.Bun !== 'undefined') {
      // Fallback jika dijalankan dengan Bun
      // @ts-ignore
      await Bun.write(fullPath, file, { createPath: true });
    } else {
      throw new Error('File buffer is not available for upload');
    }

    return newFilePath;
  }

  static async remove(file_path?: string | null) {
    if (!file_path) return;
    const fullPath = path.join(process.cwd(), file_path);
    if (!existsSync(fullPath)) return;

    if (typeof globalThis.Bun !== 'undefined') {
      // @ts-ignore
      const file = Bun.file(fullPath);
      await file.delete();
    } else {
      rmSync(fullPath, { force: true });
    }
  }

  static async removeFolder(folder_path: string) {
    if (!existsSync(folder_path)) return;
    await rm(folder_path, { recursive: true, force: true });
  }
}
