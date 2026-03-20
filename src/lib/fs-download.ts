// File System Access API utility for saving files to a user-chosen folder.
// Chrome/Edge only. Falls back to normal <a> download on unsupported browsers.

const DB_NAME = "envelove-fs";
const STORE_NAME = "handles";
const HANDLE_KEY = "download-folder";

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      req.result.createObjectStore(STORE_NAME);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function storeHandle(handle: FileSystemDirectoryHandle) {
  const db = await openDB();
  const tx = db.transaction(STORE_NAME, "readwrite");
  tx.objectStore(STORE_NAME).put(handle, HANDLE_KEY);
  return new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function getHandle(): Promise<FileSystemDirectoryHandle | null> {
  const db = await openDB();
  const tx = db.transaction(STORE_NAME, "readonly");
  const req = tx.objectStore(STORE_NAME).get(HANDLE_KEY);
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result ?? null);
    req.onerror = () => reject(req.error);
  });
}

export function isFileSystemAccessSupported(): boolean {
  return typeof window !== "undefined" && "showDirectoryPicker" in window;
}

export async function pickDownloadFolder(): Promise<string | null> {
  if (!isFileSystemAccessSupported()) return null;
  try {
    const handle = await (window as unknown as { showDirectoryPicker: () => Promise<FileSystemDirectoryHandle> }).showDirectoryPicker();
    await storeHandle(handle);
    return handle.name;
  } catch {
    // User cancelled the picker
    return null;
  }
}

export async function getStoredFolderName(): Promise<string | null> {
  try {
    const handle = await getHandle();
    return handle?.name ?? null;
  } catch {
    return null;
  }
}

export async function clearDownloadFolder(): Promise<void> {
  const db = await openDB();
  const tx = db.transaction(STORE_NAME, "readwrite");
  tx.objectStore(STORE_NAME).delete(HANDLE_KEY);
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function ensurePermission(handle: FileSystemDirectoryHandle): Promise<boolean> {
  const opts = { mode: "readwrite" as const };
  if ((await (handle as any).queryPermission(opts)) === "granted") return true;
  if ((await (handle as any).requestPermission(opts)) === "granted") return true;
  return false;
}

function fallbackDownload(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export async function saveToFolder(
  content: string,
  filename: string,
  mimeType: string = "image/svg+xml",
): Promise<"folder" | "download"> {
  try {
    const handle = await getHandle();
    if (!handle) {
      fallbackDownload(content, filename, mimeType);
      return "download";
    }
    const hasPermission = await ensurePermission(handle);
    if (!hasPermission) {
      fallbackDownload(content, filename, mimeType);
      return "download";
    }
    const fileHandle = await handle.getFileHandle(filename, { create: true });
    const writable = await fileHandle.createWritable();
    await writable.write(content);
    await writable.close();
    return "folder";
  } catch {
    fallbackDownload(content, filename, mimeType);
    return "download";
  }
}
