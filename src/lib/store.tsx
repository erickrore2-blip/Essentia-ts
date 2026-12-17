import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export type Tab = 'tabla' | 'buscar' | 'lab' | 'quiz' | 'mas';
export type Route =
  | { name: 'ficha'; z: number }
  | { name: 'lewis'; topic?: number }
  | { name: 'tool'; tool: ToolName }
  | { name: 'ar'; key?: string };
export type ToolName = 'calc' | 'comparar' | 'solubilidad' | 'moeller' | 'glosario' | 'notas' | 'ajustes' | 'acerca' | 'tarjetas';

interface Settings { fontScale: number; motion: boolean; favs: number[]; notes: Record<number, string>; found: string[] }
const DEFAULTS: Settings = { fontScale: 1, motion: true, favs: [], notes: {}, found: [] };
const KEY = 'essentia-ts:settings';

function load(): Settings {
  try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return DEFAULTS; }
}

interface Ctx {
  tab: Tab; setTab: (t: Tab) => void;
  stack: Route[]; push: (r: Route) => void; pop: () => void; replaceTop: (r: Route) => void;
  settings: Settings; update: (p: Partial<Settings>) => void;
  toast: string | null; showToast: (m: string) => void;
}
const AppCtx = createContext<Ctx>(null as unknown as Ctx);
export const useApp = () => useContext(AppCtx);

export function AppProvider({ children }: { children: ReactNode }) {
  const [tab, setTabRaw] = useState<Tab>('tabla');
  const [stack, setStack] = useState<Route[]>([]);
  const [settings, setSettings] = useState<Settings>(load);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch { /* sin almacenamiento */ }
    document.documentElement.style.setProperty('--font-scale', String(settings.fontScale));
  }, [settings]);

  const setTab = useCallback((t: Tab) => { setStack([]); setTabRaw(t); }, []);
  const push = useCallback((r: Route) => setStack((s) => [...s, r]), []);
  const replaceTop = useCallback((r: Route) => setStack((s) => [...s.slice(0, -1), r]), []);
  const pop = useCallback(() => setStack((s) => s.slice(0, -1)), []);
  const update = useCallback((p: Partial<Settings>) => setSettings((s) => ({ ...s, ...p })), []);
  const showToast = useCallback((m: string) => { setToast(m); window.setTimeout(() => setToast(null), 1800); }, []);

  const value = useMemo(() => ({ tab, setTab, stack, push, pop, replaceTop, settings, update, toast, showToast }),
    [tab, setTab, stack, push, pop, replaceTop, settings, update, toast, showToast]);
  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}
