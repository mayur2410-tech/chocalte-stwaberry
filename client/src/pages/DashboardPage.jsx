import { useCallback, useEffect, useState } from 'react';
import { api } from '../lib/api';
import { dayRange, rupee, time, todayYmd } from '../lib/format';
import DayPicker from '../components/DayPicker';
import Sheet from '../components/Sheet';

const Pay = ({ p }) => (
  <span
    className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
      p === 'cash' ? 'bg-sage text-sage-dark' : 'bg-rose text-berry-dark'
    }`}
  >
    {p === 'cash' ? 'Cash' : 'Online'}
  </span>
);

export default function DashboardPage({ refreshKey, onChanged, toast }) {
  const [day, setDay] = useState(todayYmd());
  const [summary, setSummary] = useState(null);
  const [sales, setSales] = useState([]);
  const [error, setError] = useState('');
  const [toDelete, setToDelete] = useState(null);

  const load = useCallback(async () => {
    try {
      const r = dayRange(day);
      const [s, list] = await Promise.all([api.summary(r), api.sales(r)]);
      setSummary(s);
      setSales(list);
      setError('');
    } catch (e) {
      setError(e.message);
    }
  }, [day]);

  useEffect(() => {
    load();
    const t = setInterval(load, 15000); // keep in sync with other phones
    return () => clearInterval(t);
  }, [load, refreshKey]);

  const remove = async () => {
    try {
      await api.deleteSale(toDelete._id);
      toast(`Removed ${toDelete.itemName}`);
      setToDelete(null);
      onChanged();
      load();
    } catch (e) {
      toast(e.message, true);
    }
  };

  return (
    <div className="space-y-4">
      <DayPicker value={day} onChange={setDay} />
      {error && <p className="rounded-2xl bg-rose p-3 text-sm text-berry-dark">{error}</p>}

      <div className="rounded-3xl bg-ink p-5 text-white">
        <p className="text-sm text-white/70">Total sales</p>
        <p className="font-display text-5xl font-bold tabular-nums">{rupee(summary?.total)}</p>
        <p className="mt-1 text-sm text-white/70">
          {summary?.qty ?? 0} items · {summary?.orders ?? 0} entries
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-3xl bg-sage p-4">
          <p className="text-sm font-semibold text-sage-dark">💵 Cash</p>
          <p className="font-display text-3xl font-bold tabular-nums">{rupee(summary?.cash)}</p>
        </div>
        <div className="rounded-3xl bg-rose p-4">
          <p className="text-sm font-semibold text-berry-dark">📱 Online</p>
          <p className="font-display text-3xl font-bold tabular-nums">{rupee(summary?.online)}</p>
        </div>
      </div>

      <section className="rounded-3xl border border-line bg-paper p-4">
        <h3 className="mb-2 font-display text-lg font-bold">By item</h3>
        {!summary?.byItem?.length ? (
          <p className="py-4 text-center text-muted">No sales yet</p>
        ) : (
          <ul className="divide-y divide-dashed divide-line">
            {summary.byItem.map((i) => (
              <li key={i._id} className="flex items-center justify-between gap-3 py-2.5">
                <div className="min-w-0">
                  <p className="truncate font-semibold">{i.itemName}</p>
                  <p className="truncate text-xs text-muted">
                    {i.category} · Cash {rupee(i.cash)} · Online {rupee(i.online)}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="font-bold tabular-nums">{rupee(i.amount)}</p>
                  <p className="text-xs text-muted">× {i.qty}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-3xl border border-line bg-paper p-4">
        <h3 className="mb-2 font-display text-lg font-bold">All entries</h3>
        {!sales.length ? (
          <p className="py-4 text-center text-muted">Nothing here</p>
        ) : (
          <ul className="divide-y divide-dashed divide-line">
            {sales.map((s) => (
              <li key={s._id} className="flex items-center gap-3 py-2.5">
                <div className="w-14 shrink-0 text-xs text-muted">{time(s.createdAt)}</div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">
                    {s.qty > 1 && `${s.qty}× `}
                    {s.itemName}
                  </p>
                  <p className="truncate text-xs text-muted">
                    {s.category.replace('Chocolate ', '')} · by {s.deviceName}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="font-bold tabular-nums">{rupee(s.amount)}</p>
                  <Pay p={s.payment} />
                </div>
                <button
                  onClick={() => setToDelete(s)}
                  className="h-9 w-9 shrink-0 rounded-full text-muted hover:bg-rose active:bg-rose"
                  aria-label="Delete entry"
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Sheet open={!!toDelete} onClose={() => setToDelete(null)}>
        <h2 className="font-display text-2xl font-bold">Delete this entry?</h2>
        {toDelete && (
          <p className="mt-2 text-muted">
            {toDelete.qty}× {toDelete.itemName} · {rupee(toDelete.amount)} · {toDelete.payment} at {time(toDelete.createdAt)}.
            It will be removed from totals and recorded in the audit log.
          </p>
        )}
        <button onClick={remove} className="mt-5 w-full rounded-2xl bg-berry py-4 text-lg font-semibold text-white">
          Delete
        </button>
        <button onClick={() => setToDelete(null)} className="mt-2 w-full py-3 text-muted">
          Cancel
        </button>
      </Sheet>
    </div>
  );
}
