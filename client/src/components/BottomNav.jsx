const TABS = [
  { id: 'menu', label: 'Menu', icon: '🍓' },
  { id: 'dashboard', label: 'Dashboard', icon: '📊' },
  { id: 'audit', label: 'Audit log', icon: '🧾' },
];

export default function BottomNav({ tab, onChange }) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
      <div className="mx-auto flex max-w-2xl">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => onChange(t.id)}
            className={`flex flex-1 flex-col items-center gap-0.5 py-2.5 text-xs font-semibold ${
              tab === t.id ? 'text-ink' : 'text-muted'
            }`}
          >
            <span className={`text-xl transition ${tab === t.id ? 'scale-110' : 'opacity-60 grayscale'}`}>{t.icon}</span>
            {t.label}
            <span className={`mt-0.5 h-1 w-6 rounded-full ${tab === t.id ? 'bg-berry' : 'bg-transparent'}`} />
          </button>
        ))}
      </div>
    </nav>
  );
}
