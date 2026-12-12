import { useCallback, useEffect, useState } from 'react';
import { api } from '../lib/api';
import { dayRange, rupee, time, todayYmd } from '../lib/format';
import DayPicker from '../components/DayPicker';

export default function AuditPage({ refreshKey }) {
  const [day, setDay] = useState(todayYmd());
  const [logs, setLogs] = useState(null);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(null);

  const load = useCallback(async () => {
    try {
      setLogs(await api.audit(dayRange(day)));
      setError('');
    } catch (e) {
      setError(e.message);
    }
  }, [day]);

  useEffect(() => {
    load();
    const t = setInterval(load, 15000);
    return () => clearInterval(t);
  }, [load, refreshKey]);

  const byDevice = (logs || []).reduce((acc, l) => {
    if (l.action === 'ADD') acc[l.deviceName] = (acc[l.deviceName] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="space-y-4">
      <DayPicker value={day} onChange={setDay} />
      {error && <p className="rounded-2xl bg-rose p-3 text-sm text-berry-dark">{error}</p>}

      {Object.keys(byDevice).length > 0 && (
        <div className="flex flex-wrap gap-2">
          {Object.entries(byDevice).map(([name, n]) => (
            <span key={name} className="rounded-full border border-line bg-paper px-3 py-1 text-sm">
              👤 {name} · <b>{n}</b> added
            </span>
          ))}
        </div>
      )}

      <section className="rounded-3xl border border-line bg-paper p-4">
        {logs === null ? (
          <p className="py-6 text-center text-muted">Loading…</p>
        ) : !logs.length ? (
          <p className="py-6 text-center text-muted">No activity on this day</p>
        ) : (
          <ul className="divide-y divide-dashed divide-line">
            {logs.map((l) => {
              const del = l.action === 'DELETE';
              return (
                <li key={l._id} className="py-2.5" onClick={() => setOpen(open === l._id ? null : l._id)}>
                  <div className="flex items-center gap-3">
                    <span
                      className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm font-bold ${
                        del ? 'bg-rose text-berry-dark' : 'bg-sage text-sage-dark'
                      }`}
                    >
                      {del ? '−' : '+'}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className={`truncate font-semibold ${del ? 'text-berry-dark line-through' : ''}`}>
                        {l.qty > 1 && `${l.qty}× `}
                        {l.itemName}
                      </p>
                      <p className="truncate text-xs text-muted">
                        {del ? 'Deleted' : 'Added'} by <b className="text-ink">{l.deviceName}</b> · {time(l.createdAt)}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="font-bold tabular-nums">{rupee(l.amount)}</p>
                      <p className="text-xs text-muted capitalize">{l.payment}</p>
                    </div>
                  </div>
                  {open === l._id && (
                    <div className="mt-2 rounded-2xl bg-cream p-3 text-xs break-all text-muted">
                      <p><b>Category:</b> {l.category}</p>
                      <p><b>Device ID:</b> {l.deviceId || '—'}</p>
                      <p><b>IP:</b> {l.ip || '—'}</p>
                      <p><b>Browser:</b> {l.userAgent || '—'}</p>
                      <p><b>Time:</b> {new Date(l.createdAt).toLocaleString('en-IN')}</p>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>
      <p className="text-center text-xs text-muted">Tap an entry to see device details</p>
    </div>
  );
}
