import { useEffect, useState } from 'react';
import Sheet from './Sheet';
import { getDeviceName, guessDevice } from '../lib/device';

export default function DeviceDialog({ open, required, onSave, onClose }) {
  const [name, setName] = useState('');
  useEffect(() => {
    if (open) setName(getDeviceName() || '');
  }, [open]);

  const guess = guessDevice();
  const save = (e) => {
    e.preventDefault();
    onSave((name.trim() || guess).slice(0, 60));
  };

  return (
    <Sheet open={open} onClose={required ? undefined : onClose}>
      <form onSubmit={save}>
        <h2 className="font-display text-2xl font-bold">Who's using this phone?</h2>
        <p className="mt-1 text-muted">
          Your name shows in the Audit log next to every sale added from this device. No login needed.
        </p>
        <input
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={`e.g. Rahul – ${guess}`}
          maxLength={60}
          className="mt-4 w-full rounded-2xl border border-line bg-white px-4 py-3.5 text-lg outline-none focus:border-ink"
        />
        <button
          type="button"
          onClick={() => setName(name.trim() ? `${name.trim()} (${guess})` : guess)}
          className="mt-2 text-sm font-medium text-berry"
        >
          + Use device name: {guess}
        </button>
        <button type="submit" className="mt-5 w-full rounded-2xl bg-ink py-4 text-lg font-semibold text-white">
          Save
        </button>
      </form>
    </Sheet>
  );
}
