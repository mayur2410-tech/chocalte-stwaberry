const ID_KEY = 'dd.deviceId';
const NAME_KEY = 'dd.deviceName';

function makeId() {
  // crypto.randomUUID only exists on https/localhost, so fall back on plain LAN http
  if (globalThis.crypto?.randomUUID) return crypto.randomUUID();
  return 'dev-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
}

export function getDeviceId() {
  let id = localStorage.getItem(ID_KEY);
  if (!id) {
    id = makeId();
    localStorage.setItem(ID_KEY, id);
  }
  return id;
}

export const getDeviceName = () => localStorage.getItem(NAME_KEY) || '';
export const setDeviceName = (n) => localStorage.setItem(NAME_KEY, n.trim());

// Best guess like "Android · Chrome" or "iPhone · Safari"
export function guessDevice() {
  const ua = navigator.userAgent;
  let os = 'Device';
  if (/iPhone/.test(ua)) os = 'iPhone';
  else if (/iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) os = 'iPad';
  else if (/Android/.test(ua)) {
    const m = ua.match(/Android [\d.]+; ([^;)]+?)(?: Build|\))/);
    os = m && !/^K$/.test(m[1].trim()) ? m[1].trim() : 'Android';
  } else if (/Windows/.test(ua)) os = 'Windows PC';
  else if (/Macintosh/.test(ua)) os = 'Mac';
  else if (/Linux/.test(ua)) os = 'Linux';
  let br = '';
  if (/EdgA?\//.test(ua)) br = 'Edge';
  else if (/SamsungBrowser/.test(ua)) br = 'Samsung';
  else if (/CriOS|Chrome\//.test(ua)) br = 'Chrome';
  else if (/FxiOS|Firefox\//.test(ua)) br = 'Firefox';
  else if (/Safari\//.test(ua)) br = 'Safari';
  return br ? `${os} · ${br}` : os;
}
