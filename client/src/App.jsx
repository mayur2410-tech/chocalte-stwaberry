import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from './lib/api';
import { getDeviceId, getDeviceName, setDeviceName } from './lib/device';
import { dayRange, rupee, todayYmd } from './lib/format';
import BottomNav from './components/BottomNav';
import SaleDialog from './components/SaleDialog';
import DeviceDialog from './components/DeviceDialog';
import MenuPage from './pages/MenuPage';
import DashboardPage from './pages/DashboardPage';
import AuditPage from './pages/AuditPage';

export default function App() {
  const [tab, setTab] = useState(() => localStorage.getItem('dd.tab') || 'menu');
  const [menu, setMenu] = useState(null);
  const [picked, setPicked] = useState(null);
  const [device, setDevice] = useState(getDeviceName());
  const [deviceOpen, setDeviceOpen] = useState(!getDeviceName());
  const [today, setToday] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [toastMsg, setToastMsg] = useState(null);
  const toastTimer = useRef();

  useEffect(() => {
    getDeviceId();
    api.menu().then(setMenu).catch(() => setMenu([]));
  }, []);

  useEffect(() => localStorage.setItem('dd.tab', tab), [tab]);

  const loadToday = useCallback(() => {
    api.summary(dayRange(todayYmd())).then(setToday).catch(() => {});
  }, []);

  useEffect(() => {
    loadToday();
    const t = setInterval(loadToday, 15000);
    return () => clearInterval(t);
  }, [loadToday, refreshKey]);

  const toast = useCallback((text, error = false, action) => {
    clearTimeout(toastTimer.current);
    setToastMsg({ text, error, action });
    toastTimer.current = setTimeout(() => setToastMsg(null), action ? 5000 : 2500);
  }, []);

  const changed = () => setRefreshKey((k) => k + 1);

  const addSale = async (body) => {
    try {
      const sale = await api.addSale(body);
      setPicked(null);
      changed();
      if (navigator.vibrate) navigator.vibrate(30);
      toast(`✓ ${sale.qty > 1 ? sale.qty + '× ' : ''}${sale.itemName} · ${rupee(sale.amount)} ${sale.payment}`, false, {
        label: 'Undo',
        run: async () => {
          await api.deleteSale(sale._id);
          changed();
          toast('Entry undone');
        },
      });
    } catch (e) {
      toast(e.message || 'Could not save. Check internet.', true);
    }
  };

  const soldToday = Object.fromEntries((today?.byItem || []).map((i) => [i._id, i.qty]));

  return (
    <div className="min-h-dvh pb-28">
      <header className="sticky top-0 z-30 border-b border-line bg-cream/90 pt-[env(safe-area-inset-top)] backdrop-blur">
        <div className="mx-auto flex max-w-2xl items-center gap-3 px-4 py-3">
          <div className="min-w-0 flex-1">
            <h1 className="font-display text-2xl leading-none font-extrabold">Doom's Desert</h1>
            <button onClick={() => setDeviceOpen(true)} className="mt-0.5 max-w-full truncate text-xs text-muted">
              👤 {device || 'Set your name'} <span className="underline">change</span>
            </button>
          </div>
          <button
            onClick={() => setTab('dashboard')}
            className="shrink-0 rounded-2xl bg-ink px-3 py-1.5 text-right text-white"
          >
            <p className="text-[10px] tracking-wider text-white/60 uppercase">Today</p>
            <p className="font-display text-lg leading-tight font-bold tabular-nums">{rupee(today?.total)}</p>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 pt-4">
        {tab === 'menu' && <MenuPage menu={menu} soldToday={soldToday} onPick={setPicked} />}
        {tab === 'dashboard' && <DashboardPage refreshKey={refreshKey} onChanged={changed} toast={toast} />}
        {tab === 'audit' && <AuditPage refreshKey={refreshKey} />}
        {menu && !menu.length && tab === 'menu' && (
          <p className="rounded-2xl bg-rose p-4 text-center text-berry-dark">Can't reach the server. Is it running?</p>
        )}
      </main>

      <BottomNav tab={tab} onChange={setTab} />

      <SaleDialog item={picked} onClose={() => setPicked(null)} onConfirm={addSale} />
      <DeviceDialog
        open={deviceOpen}
        required={!device}
        onClose={() => setDeviceOpen(false)}
        onSave={(n) => {
          setDeviceName(n);
          setDevice(n);
          setDeviceOpen(false);
        }}
      />

      {toastMsg && (
        <div
          className={`animate-pop fixed bottom-24 left-1/2 z-[60] flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-center gap-3 rounded-2xl px-4 py-3 text-white shadow-xl ${
            toastMsg.error ? 'bg-berry' : 'bg-ink'
          }`}
        >
          <span className="min-w-0 flex-1 text-sm">{toastMsg.text}</span>
          {toastMsg.action && (
            <button
              onClick={() => {
                const a = toastMsg.action;
                setToastMsg(null);
                a.run().catch((e) => toast(e.message, true));
              }}
              className="shrink-0 rounded-xl bg-white/15 px-3 py-1.5 text-sm font-bold"
            >
              {toastMsg.action.label}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
