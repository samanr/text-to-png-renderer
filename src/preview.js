import { tmpdir } from 'os';
import { join } from 'path';
import { writeFileSync, unlinkSync } from 'fs';
import open from 'open';

const TEMP_PATH = join(tmpdir(), 'text-to-png-preview.png');

export function writePreview(buffer) {
  writeFileSync(TEMP_PATH, buffer);
}

export async function openPreview() {
  await open(TEMP_PATH);
}

export function cleanupPreview() {
  try {
    unlinkSync(TEMP_PATH);
  } catch {
    // Temp file may not exist — that's fine
  }
}
