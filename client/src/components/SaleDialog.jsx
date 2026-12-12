import { useEffect, useState } from 'react';
import Sheet from './Sheet';
import { rupee } from '../lib/format';

export default function SaleDialog({ item, onClose, onConfirm }) {
  const [payment, setPayment] = useState('online');
  const [qty, setQty] = useState(1);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (item) {
      setPayment('online');
      setQty(1);
      setBusy(false);
    }
  }, [item]);

  if (!item) return null;

  const submit = async () => {
    setBusy(true);
    try {
      await onConfirm({ itemId: item.id, payment, qty });
    } finally {
      setBusy(false);
    }
  };

  const opt = (value, label, icon) => {
    const active = payment === value;
    return (
      <button
        type="button"
        onClick={() => setPayment(value)}
        aria-pressed={active}
        className={`flex flex-1 flex-col items-center gap-1 rounded-2xl border-2 py-4 text-lg font-semibold transition ${
          active
            ? value === 'cash'
              ? 'border-sage-dark bg-sage text-ink'
              : 'border-berry bg-rose text-ink'
            : 'border-line bg-white text-muted'
        }`}
      >
        <span className="text-2xl">{icon}</span>
        {label}
      </button>
    );
  };

  return (
    <Sheet open onClose={busy ? undefined : onClose}>
      <div className="flex items-start gap-3">
        <img src={item.image} alt="" className="h-16 w-16 shrink-0 object-contain" />
        <div className="min-w-0">
          <p className="text-xs font-semibold tracking-wider text-muted uppercase">{item.category}</p>
          <h2 className="font-display text-xl leading-tight font-bold">{item.name}</h2>
          <p className="text-muted">{rupee(item.price)} each</p>
        </div>
      </div>

      <p className="mt-5 mb-2 text-sm font-semibold text-muted">Payment method</p>
      <div className="flex gap-3">
        {opt('online', 'Online', '📱')}
        {opt('cash', 'Cash', '💵')}
      </div>

      <div className="mt-5 flex items-center justify-between">
        <span className="text-sm font-semibold text-muted">Quantity</span>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            className="h-11 w-11 rounded-full border border-line bg-white text-2xl leading-none"
            aria-label="Less"
          >
            −
          </button>
          <span className="w-8 text-center text-2xl font-bold tabular-nums">{qty}</span>
          <button
            type="button"
            onClick={() => setQty((q) => Math.min(50, q + 1))}
            className="h-11 w-11 rounded-full border border-line bg-white text-2xl leading-none"
            aria-label="More"
          >
            +
          </button>
        </div>
      </div>

      <button
        type="button"
        disabled={busy}
        onClick={submit}
        className="mt-6 w-full rounded-2xl bg-ink py-4 text-lg font-semibold text-white active:scale-[.98] disabled:opacity-60"
      >
        {busy ? 'Saving…' : `Add ${rupee(item.price * qty)} · ${payment === 'cash' ? 'Cash' : 'Online'}`}
      </button>
      <button type="button" onClick={onClose} disabled={busy} className="mt-2 w-full py-3 text-muted">
        Cancel
      </button>
    </Sheet>
  );
}
