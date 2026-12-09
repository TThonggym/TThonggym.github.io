/**
 * Thin API client handling JSON requests, credentials, and typed error messages.
 */
export async function api(path, options = {}) {
  const host = typeof window !== 'undefined' ? window.location.hostname : '';
  if (host === 'appassets.androidplatform.net' || host.endsWith('.github.io')) {
    const { offlineApi } = await import('./offlineApi.js');
    return offlineApi(path, options);
  }
  const { method = 'GET', body } = options;
  const headers = {};
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  let res;
  try {
    res = await fetch(path, {
      method,
      headers,
      credentials: 'same-origin',
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Không kết nối được tới máy chủ (server tại D:\\gym-coach-app chưa chạy hoặc mất mạng). Hãy bật server rồi thử lại.');
  }

  const text = await res.text();
  let data = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { error: text || 'Phản hồi không hợp lệ từ server.' };
  }

  if (!res.ok) {
    const err = new Error(data.error || `Lỗi HTTP ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
