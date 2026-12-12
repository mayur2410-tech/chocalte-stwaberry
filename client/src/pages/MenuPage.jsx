import { rupee } from '../lib/format';

const BG = { sage: 'bg-sage', butter: 'bg-butter', rose: 'bg-rose' };

export default function MenuPage({ menu, soldToday, onPick }) {
  if (!menu) return <p className="py-16 text-center text-muted">Loading menu…</p>;

  return (
    <div className="space-y-4">
      {menu.map((cat) => {
        const special = cat.id === 'special';
        return (
          <section
            key={cat.id}
            className={`overflow-hidden rounded-3xl border ${special ? 'border-berry/30 bg-rose/60' : 'border-line bg-paper'}`}
          >
            <div className={`flex items-center gap-3 px-4 py-3 ${special ? '' : BG[cat.color]}`}>
              <img src={cat.image} alt="" className="h-14 w-14 shrink-0 object-contain" />
              {special ? (
                <span className="rounded-full bg-berry/15 px-3 py-1 text-xs font-bold tracking-widest text-berry-dark uppercase">
                  ✦ Must try
                </span>
              ) : (
                <h2 className="font-display text-xl leading-tight font-bold">{cat.title}</h2>
              )}
            </div>

            <ul className="divide-y divide-dashed divide-line px-4">
              {cat.items.map((item) => {
                const sold = soldToday[item.id] || 0;
                return (
                  <li key={item.id} className="flex items-center gap-3 py-3">
                    <div className="min-w-0 flex-1">
                      <p className={special ? 'font-display text-lg leading-tight font-bold' : 'text-lg font-semibold'}>
                        {item.name}
                      </p>
                      {item.note && <p className="text-sm text-muted">{item.note}</p>}
                      <p className="text-sm text-muted">
                        <span className="font-semibold text-ink">{rupee(item.price)}</span>
                        {sold > 0 && <span className="ml-2 rounded-full bg-sage px-2 py-0.5 text-xs font-semibold text-sage-dark">{sold} today</span>}
                      </p>
                    </div>
                    <button
                      onClick={() => onPick({ ...item, category: cat.title, image: cat.image })}
                      className="h-14 w-16 shrink-0 rounded-2xl bg-ink text-xl font-bold text-white shadow-md active:scale-95"
                      aria-label={`Add one ${item.name}`}
                    >
                      +1
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
