'use client';

import { useState, useEffect, useRef } from 'react';
import { Icons } from '../ui/Icons';

interface CmdItem {
  label: string;
  sub?: string;
  shortcut?: string;
  icon: React.ReactNode;
  action: () => void;
}
interface CmdSection { section: string; items: CmdItem[]; }

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  cmdItems: CmdSection[];
}

export function CommandPalette({ open, onClose, cmdItems }: CommandPaletteProps) {
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = q
    ? cmdItems.map(s => ({ ...s, items: s.items.filter(i => i.label.toLowerCase().includes(q.toLowerCase())) })).filter(s => s.items.length)
    : cmdItems;
  const flat = filtered.flatMap(s => s.items);

  useEffect(() => { if (open) { inputRef.current?.focus(); setSel(0); } }, [open]);
  useEffect(() => { if (!open) setQ(''); }, [open]);

  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); setSel(s => (s + 1) % Math.max(1, flat.length)); }
      if (e.key === 'ArrowUp') { e.preventDefault(); setSel(s => (s - 1 + Math.max(1, flat.length)) % Math.max(1, flat.length)); }
      if (e.key === 'Enter') { e.preventDefault(); flat[sel]?.action(); }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [open, flat, sel]);

  if (!open) return null;

  let idx = 0;
  return (
    <div className="cmd-overlay" onClick={onClose}>
      <div className="cmd-panel" onClick={e => e.stopPropagation()}>
        {/* Input */}
        <div className="flex items-center gap-[10px] px-[18px] py-[14px]" style={{ borderBottom: '1px solid var(--border)' }}>
          <span className="flex items-center" style={{ color: 'var(--text-muted)' }}><Icons.Search /></span>
          <input
            ref={inputRef}
            placeholder="Search commands, agents, posts…"
            value={q}
            onChange={e => { setQ(e.target.value); setSel(0); }}
            className="flex-1 bg-transparent border-none outline-none text-[15px]"
            style={{ color: 'var(--text)', fontFamily: 'DM Sans, sans-serif' }}
          />
          <span
            className="cursor-pointer px-[5px] py-[2px] rounded-[4px] text-[9px] tracking-[0.5px]"
            style={{ fontFamily: 'Space Mono, monospace', background: 'var(--surface3)', border: '1px solid var(--border)', color: 'var(--text-faint)' }}
            onClick={onClose}
          >ESC</span>
        </div>

        {/* Items */}
        <div style={{ maxHeight: 320, overflowY: 'auto', padding: '4px 0' }}>
          {filtered.map(s => (
            <div key={s.section}>
              <div className="px-[18px] pt-[10px] pb-1 text-[8px] tracking-[2px] uppercase" style={{ fontFamily: 'Space Mono, monospace', color: 'var(--text-faint)' }}>
                {s.section}
              </div>
              {s.items.map(item => {
                const ci = idx++;
                const isSelected = sel === ci;
                return (
                  <div
                    key={item.label}
                    className="flex items-center gap-[10px] px-[18px] py-[9px] cursor-pointer text-[13.5px] transition-colors duration-[100ms]"
                    style={{
                      color: isSelected ? 'var(--text)' : 'var(--text-dim)',
                      background: isSelected ? 'var(--teal-glow)' : undefined,
                    }}
                    onClick={item.action}
                    onMouseEnter={() => setSel(ci)}
                  >
                    <span className="w-4 flex items-center" style={{ color: isSelected ? 'var(--teal-bright)' : 'var(--text-muted)' }}>
                      {item.icon}
                    </span>
                    {item.label}
                    {item.sub && <span className="text-[11px] ml-1" style={{ color: 'var(--text-faint)' }}>{item.sub}</span>}
                    {item.shortcut && <span className="ml-auto text-[9px]" style={{ fontFamily: 'Space Mono, monospace', color: 'var(--text-faint)' }}>{item.shortcut}</span>}
                  </div>
                );
              })}
            </div>
          ))}
          {flat.length === 0 && (
            <div className="px-[18px] py-5 text-center text-[13px]" style={{ color: 'var(--text-faint)' }}>
              No results for &ldquo;{q}&rdquo;
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex gap-[14px] px-[18px] py-2 text-[9px]" style={{ borderTop: '1px solid var(--border)', fontFamily: 'Space Mono, monospace', color: 'var(--text-faint)' }}>
          <span>↑↓ navigate</span><span>↵ select</span><span>esc close</span>
        </div>
      </div>
    </div>
  );
}

/* ── TOAST ── */
export interface ToastItem { id: number; msg: string; type: 'success' | 'error' | 'info'; }

const borderColor = { success: 'var(--green)', error: 'var(--rose)', info: 'var(--teal-bright)' };

export function Toasts({ toasts }: { toasts: ToastItem[] }) {
  return (
    <div className="fixed bottom-6 right-6 z-[2000] flex flex-col gap-2 pointer-events-none">
      {toasts.map(t => (
        <div
          key={t.id}
          className="toast-enter flex items-center gap-2 px-4 py-[10px] rounded-xl text-[13px] pointer-events-auto"
          style={{
            background: 'var(--surface3)',
            border: '1px solid var(--border-mid)',
            color: 'var(--text)',
            boxShadow: '0 12px 32px rgba(0,0,0,0.5), 0 2px 8px rgba(0,0,0,0.3)',
            backdropFilter: 'blur(12px)',
            borderLeft: `2px solid ${borderColor[t.type]}`,
          }}
        >
          {t.msg}
        </div>
      ))}
    </div>
  );
}

export function useToast() {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const add = (msg: string, type: ToastItem['type'] = 'info') => {
    const id = Date.now();
    setToasts(p => [...p, { id, msg, type }]);
    setTimeout(() => setToasts(p => p.filter(x => x.id !== id)), 3200);
  };
  return { toasts, add };
}
