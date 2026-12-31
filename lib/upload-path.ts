/**
 * Storage name for an uploaded photo. Product IDs are free text, and storage
 * rejects some characters and treats "/" as a folder, so only safe ones are kept.
 */
export function buildUploadPath(prefix: string, fileName: string, now = Date.now()): string {
  const safePrefix = prefix.trim().replace(/[^a-zA-Z0-9_-]+/g, "-") || "photo";
  const ext = /\.([a-z0-9]{1,5})$/i.exec(fileName)?.[1].toLowerCase() ?? "jpg";
  return `${safePrefix}-${now}.${ext}`;
}
