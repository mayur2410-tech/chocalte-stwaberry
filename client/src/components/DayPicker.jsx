import { todayYmd } from '../lib/format';

export default function DayPicker({ value, onChange }) {
  const today = todayYmd();
  const yesterday = todayYmd(-1);
  const chip = (v, label) => (
    <button
      type="button"
      onClick={() => onChange(v)}
      className={`rounded-full px-4 py-2 text-sm font-semibold ${
        value === v ? 'bg-ink text-white' : 'border border-line bg-white text-ink'
      }`}
    >
      {label}
    </button>
  );
  return (
    <div className="flex items-center gap-2">
      {chip(today, 'Today')}
      {chip(yesterday, 'Yesterday')}
      <input
        type="date"
        value={value}
        max={today}
        onChange={(e) => e.target.value && onChange(e.target.value)}
        className={`min-w-0 flex-1 rounded-full border px-3 py-2 text-sm ${
          value !== today && value !== yesterday ? 'border-ink bg-ink text-white' : 'border-line bg-white'
        }`}
        aria-label="Pick a date"
      />
    </div>
  );
}
