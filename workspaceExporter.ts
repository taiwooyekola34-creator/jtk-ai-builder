import { WORKSPACE_FILES } from 'virtual:jtk-workspace-files';

export interface WorkspaceFileEntry {
  path: string;
  content: string;
  category: 'config' | 'source';
  bytes: number;
  lines: number;
}

const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC32_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

export function getWorkspaceEntries(): WorkspaceFileEntry[] {
  const encoder = new TextEncoder();
  return Object.entries(WORKSPACE_FILES)
    .map(([filePath, content]) => ({
      path: filePath,
      content,
      category: (filePath.startsWith('src/') ? 'source' : 'config') as 'config' | 'source',
      bytes: encoder.encode(content).length,
      lines: content.length === 0 ? 0 : content.split('\n').length,
    }))
    .sort((a, b) => {
      if (a.category !== b.category) {
        return a.category === 'config' ? -1 : 1;
      }
      return a.path.localeCompare(b.path);
    });
}

export function formatByteSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

export function createZipArchive(
  files: Record<string, string>,
  rootFolder = 'jtk-ai-builder'
): Uint8Array {
  const encoder = new TextEncoder();
  const localChunks: Uint8Array[] = [];
  const centralChunks: Uint8Array[] = [];
  let offset = 0;

  const sortedPaths = Object.keys(files).sort((a, b) => a.localeCompare(b));
  const prefix = rootFolder ? `${rootFolder.replace(/\/+$/, '')}/` : '';

  for (const relPath of sortedPaths) {
    const cleanPath = relPath.replace(/^\/+/, '');
    const nameBytes = encoder.encode(`${prefix}${cleanPath}`);
    const dataBytes = encoder.encode(files[relPath]);
    const checksum = crc32(dataBytes);
    const size = dataBytes.length;

    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true); // UTF-8 filename encoding
    lv.setUint16(8, 0, true); // Store (uncompressed)
    lv.setUint16(10, 0, true);
    lv.setUint16(12, 0x5421, true);
    lv.setUint32(14, checksum, true);
    lv.setUint32(18, size, true);
    lv.setUint32(22, size, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    localHeader.set(nameBytes, 30);

    localChunks.push(localHeader, dataBytes);

    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(centralHeader.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0x5421, true);
    cv.setUint32(16, checksum, true);
    cv.setUint32(20, size, true);
    cv.setUint32(24, size, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    centralHeader.set(nameBytes, 46);

    centralChunks.push(centralHeader);
    offset += localHeader.length + dataBytes.length;
  }

  let centralSize = 0;
  for (const chunk of centralChunks) {
    centralSize += chunk.length;
  }

  const endRecord = new Uint8Array(22);
  const ev = new DataView(endRecord.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, sortedPaths.length, true);
  ev.setUint16(10, sortedPaths.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  const totalLength = offset + centralSize + endRecord.length;
  const archive = new Uint8Array(totalLength);
  let cursor = 0;
  for (const chunk of localChunks) {
    archive.set(chunk, cursor);
    cursor += chunk.length;
  }
  for (const chunk of centralChunks) {
    archive.set(chunk, cursor);
    cursor += chunk.length;
  }
  archive.set(endRecord, cursor);

  return archive;
}

export function createWorkspaceZipBlob(): Blob {
  const bytes = createZipArchive(WORKSPACE_FILES, 'jtk-ai-builder');
  const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
  return new Blob([buffer], { type: 'application/zip' });
}

export function createWorkspaceBundleJson(): string {
  const entries = getWorkspaceEntries();
  return JSON.stringify(
    {
      project: 'JTK AI BUILDER',
      framework: 'React 19 + Vite + TypeScript + Tailwind CSS',
      exportedAt: new Date().toISOString(),
      fileCount: entries.length,
      totalBytes: entries.reduce((sum, item) => sum + item.bytes, 0),
      runCommands: ['npm install', 'npm run dev', 'npm run build'],
      files: WORKSPACE_FILES,
    },
    null,
    2
  );
}
