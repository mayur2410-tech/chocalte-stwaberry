import { getDeviceId, getDeviceName } from './device';

async function req(path, opts = {}) {
  const res = await fetch('/api' + path, {
    ...opts,
    headers: {
      'Content-Type': 'application/json',
      'x-device-id': getDeviceId(),
      'x-device-name': encodeURIComponent(getDeviceName() || 'Unknown device'),
      ...opts.headers,
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

const qs = ({ from, to }) => `?from=${encodeURIComponent(from.toISOString())}&to=${encodeURIComponent(to.toISOString())}`;

export const api = {
  menu: () => req('/menu'),
  addSale: (body) => req('/sales', { method: 'POST', body: JSON.stringify(body) }),
  deleteSale: (id) => req('/sales/' + id, { method: 'DELETE' }),
  sales: (r) => req('/sales' + qs(r)),
  summary: (r) => req('/summary' + qs(r)),
  audit: (r) => req('/audit' + qs(r)),
};
