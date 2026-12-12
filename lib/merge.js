// Pure diff-merge logic for imports (no DOM, no IndexedDB — runs in Node).
//
// Rules, per record (matched by its key):
//   - unknown key            → add
//   - field blank locally    → fill in from import
//   - field differs          → take the imported value
//   - imported value blank   → ignored: an import NEVER deletes or blanks
//                              anything. Deleting is a manual, local action.
// When the local record is newer (timestamp field) and the import would
// overwrite differing values, the change is proposed but unchecked by
// default. Applying a plan and planning again yields no changes, so
// exporting/importing back and forth between devices converges.

export function isBlank(value) {
  return value == null || value === '' || (Array.isArray(value) && value.length === 0);
}

function isBlob(value) {
  return typeof Blob !== 'undefined' && value instanceof Blob;
}

export function sameValue(a, b) {
  if (a === b) return true;
  // Comparing blob contents would mean reading every attachment on every
  // import; size + type is a cheap and in practice reliable stand-in.
  if (isBlob(a) || isBlob(b)) return isBlob(a) && isBlob(b) && a.size === b.size && a.type === b.type;
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const keysA = Object.keys(a);
  if (keysA.length !== Object.keys(b).length) return false;
  return keysA.every(k => Object.prototype.hasOwnProperty.call(b, k) && sameValue(a[k], b[k]));
}

function compareTimestamps(a, b) {
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  return String(a).localeCompare(String(b));
}

/**
 * Returns { adds: [{ key, record }],
 *           changes: [{ key, record, filled: [field], updated: [field], localNewer }],
 *           unchanged: number }
 * `record` is always the complete record to write.
 */
export function planStoreMerge(localRecords, importedRecords, {
  keyPath,
  timestampField = 'updatedAt',
  ignoreFields = [timestampField],
} = {}) {
  const localByKey = new Map(localRecords.map(r => [r[keyPath], r]));
  const adds = [];
  const changes = [];
  let unchanged = 0;

  for (const imported of importedRecords) {
    if (!imported || typeof imported !== 'object') continue;
    const key = imported[keyPath];
    if (key == null) continue;

    const local = localByKey.get(key);
    if (!local) {
      adds.push({ key, record: imported });
      localByKey.set(key, imported); // duplicates within one import collapse
      continue;
    }

    const merged = { ...local };
    const filled = [];
    const updated = [];
    for (const [field, value] of Object.entries(imported)) {
      if (field === keyPath || ignoreFields.includes(field) || isBlank(value)) continue;
      if (isBlank(local[field])) { merged[field] = value; filled.push(field); }
      else if (!sameValue(local[field], value)) { merged[field] = value; updated.push(field); }
    }
    if (filled.length === 0 && updated.length === 0) { unchanged++; continue; }

    const lt = local[timestampField];
    const it = imported[timestampField];
    const localNewer = lt != null && it != null && compareTimestamps(lt, it) > 0;
    if (lt != null || it != null) {
      merged[timestampField] = lt == null ? it : it == null ? lt : (localNewer ? lt : it);
    }
    changes.push({ key, record: merged, filled, updated, localNewer });
  }

  return { adds, changes, unchanged };
}
