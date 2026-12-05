/**
 * Shared upload protocol for `vk-file-input` (with `upload-url`) and
 * `vk-markdown-editor` (dropped / pasted / picked images).
 *
 * Every upload first fires a cancelable `vk-upload` event on the host
 * (bubbles, composed). `event.detail`:
 *
 *   file                 the File about to be uploaded
 *   reject(message?)     refuse it (e.g. over the hub's size limit); the row
 *                        shows `message`. Plain `event.preventDefault()` does
 *                        the same with a generic message.
 *   respondWith(result)  handle the upload yourself. `result` is a Promise (or
 *                        value) resolving to `{ url }` or a URL string; a
 *                        rejection shows its message on the row.
 *   progress(percent)    report progress (0–100) while handling it yourself.
 *   signal               AbortSignal; aborted when the user removes the row.
 *
 * Unhandled, the component POSTs `multipart/form-data` to `upload-url` with
 * the file under `upload-field` (default `file`), same-origin credentials and
 * `Accept: application/json`. A 2xx response must be JSON `{ "url": "…" }`
 * (other keys are passed through). Non-2xx: the JSON `error` or `message`
 * string, if any, is shown on the row.
 */

export class UploadError extends Error {
  constructor(message, { rejected = false } = {}) {
    super(message);
    this.name = 'UploadError';
    this.rejected = rejected;
  }
}

function normalizeResult(result) {
  if (typeof result === 'string') return { url: result };
  if (result && typeof result.url === 'string') return result;
  throw new UploadError('The upload did not return a URL');
}

/**
 * @param {HTMLElement} host Element the `vk-upload` event is fired on.
 * @param {File} file
 * @param {{ url?: string, field?: string, signal?: AbortSignal, onProgress?: (percent: number) => void }} [opts]
 * @returns {Promise<{ url: string, [key: string]: unknown }>}
 */
export async function requestUpload(host, file, { url = '', field = 'file', signal, onProgress } = {}) {
  let response = null;
  let reason = '';
  const detail = {
    file,
    signal,
    reject(message) {
      reason = message ? String(message) : '';
      event.preventDefault();
    },
    respondWith(result) {
      response = Promise.resolve(result);
    },
    progress(percent) {
      onProgress?.(Math.max(0, Math.min(100, Number(percent) || 0)));
    },
  };
  const event = new CustomEvent('vk-upload', {
    bubbles: true, composed: true, cancelable: true, detail,
  });
  host.dispatchEvent(event);

  if (response) {
    const result = await response;
    if (signal?.aborted) throw new DOMException('Upload cancelled', 'AbortError');
    return normalizeResult(result);
  }
  if (event.defaultPrevented) throw new UploadError(reason || 'This file was not accepted', { rejected: true });
  if (!url) throw new UploadError('Uploads are not set up here');
  return xhrUpload(url, field, file, signal, onProgress);
}

function xhrUpload(url, field, file, signal, onProgress) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) { reject(new DOMException('Upload cancelled', 'AbortError')); return; }
    const xhr = new XMLHttpRequest();
    const body = new FormData();
    body.append(field || 'file', file, file.name);
    xhr.open('POST', url);
    xhr.setRequestHeader('Accept', 'application/json');
    xhr.upload.addEventListener('progress', (e) => {
      if (e.lengthComputable) onProgress?.(Math.round((e.loaded / e.total) * 100));
    });
    const onAbort = () => xhr.abort();
    signal?.addEventListener('abort', onAbort, { once: true });
    xhr.addEventListener('abort', () => reject(new DOMException('Upload cancelled', 'AbortError')));
    xhr.addEventListener('error', () => reject(new UploadError('Upload failed: network error')));
    xhr.addEventListener('load', () => {
      signal?.removeEventListener('abort', onAbort);
      let json = null;
      try { json = JSON.parse(xhr.responseText); } catch { /* not JSON */ }
      if (xhr.status < 200 || xhr.status >= 300) {
        const msg = (json && (json.error || json.message)) || `Upload failed (${xhr.status}${xhr.statusText ? ` ${xhr.statusText}` : ''})`;
        reject(new UploadError(String(msg)));
        return;
      }
      try { resolve(normalizeResult(json)); } catch (err) { reject(err); }
    });
    xhr.send(body);
  });
}

/** `1.2 MB`, `640 KB`, `12 B`. */
export function formatBytes(bytes) {
  const n = Number(bytes) || 0;
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${Math.round(n / 1024)} KB`;
  return `${(n / (1024 * 1024)).toFixed(n < 10 * 1024 * 1024 ? 1 : 0)} MB`;
}

/** Whether `file` matches an `accept` list (`image/*`, `image/png`, `.png`). Empty accept matches all. */
export function fileMatchesAccept(file, accept) {
  if (!accept) return true;
  const type = (file.type || '').toLowerCase();
  const name = file.name.toLowerCase();
  return accept.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean).some((a) => {
    if (a.startsWith('.')) return name.endsWith(a);
    if (a.endsWith('/*')) return type.startsWith(a.slice(0, -1));
    return type === a;
  });
}
