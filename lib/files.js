// Getting files out of and into the app — the bridge to iCloud Drive /
// Files / any synced folder. No server involved.
import { confirmDialog } from './ui.js';

// Touch devices (iPhone, iPad, Android) get the OS share sheet, where
// "In Dateien sichern" saves straight into iCloud Drive. Detected by input
// capability, not user agent: iPadOS reports itself as a Mac.
export function prefersShareSheet() {
  return (typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches) || navigator.maxTouchPoints > 1;
}

const PICKER_TYPES = {
  zip: { description: 'ZIP-Archiv', accept: { 'application/zip': ['.zip'] } },
  json: { description: 'JSON-Datei', accept: { 'application/json': ['.json'] } },
};

async function share(file) {
  try {
    // No `title`/`text` next to `files`: some targets ("In Dateien sichern")
    // would otherwise save an extra "Text.txt".
    await navigator.share({ files: [file] });
    return 'shared';
  } catch (err) {
    if (err.name === 'AbortError') return 'cancelled';
    throw err;
  }
}

/**
 * Hands `blob` to the user as `fileName`. Returns 'shared' | 'saved' |
 * 'downloaded' | 'cancelled'.
 */
export async function saveFile(blob, fileName) {
  const file = new File([blob], fileName, { type: blob.type || 'application/octet-stream' });

  if (prefersShareSheet() && navigator.canShare?.({ files: [file] })) {
    try {
      return await share(file);
    } catch (err) {
      // share() needs a fresh user gesture; if collecting the data took too
      // long the gesture has expired. Ask for one more tap.
      if (err.name !== 'NotAllowedError') throw err;
      const ok = await confirmDialog({ title: 'Datei ist bereit', body: fileName, confirmLabel: 'Teilen / Sichern' });
      return ok ? share(file) : 'cancelled';
    }
  }

  // Chromium desktop: real "Save as" dialog — the user can pick the iCloud
  // Drive / Dropbox folder directly instead of digging in Downloads.
  if (typeof window.showSaveFilePicker === 'function') {
    try {
      const ext = fileName.split('.').pop().toLowerCase();
      const handle = await window.showSaveFilePicker({
        suggestedName: fileName,
        types: PICKER_TYPES[ext] ? [PICKER_TYPES[ext]] : undefined,
      });
      const writable = await handle.createWritable();
      await writable.write(file);
      await writable.close();
      return 'saved';
    } catch (err) {
      if (err.name === 'AbortError') return 'cancelled';
      // SecurityError (gesture expired) etc. → plain download below
    }
  }

  const url = URL.createObjectURL(file);
  const a = Object.assign(document.createElement('a'), { href: url, download: fileName });
  a.style.display = 'none';
  document.body.append(a);
  a.click();
  a.remove();
  // Revoking right away can cancel the download in Safari.
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
  return 'downloaded';
}

/**
 * Opens the system file picker. Resolves the chosen File, or null on
 * cancel. On iOS the picker includes iCloud Drive and works fully offline
 * for files already on the device.
 */
export function pickFile({ accept = '' } = {}) {
  return new Promise(resolve => {
    const input = Object.assign(document.createElement('input'), { type: 'file', accept });
    input.style.display = 'none';
    document.body.append(input);
    const done = file => { input.remove(); resolve(file); };
    input.addEventListener('change', () => done(input.files[0] || null), { once: true });
    input.addEventListener('cancel', () => done(null), { once: true });
    input.click();
  });
}
