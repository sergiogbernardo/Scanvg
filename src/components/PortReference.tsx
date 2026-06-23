import { useMemo, useState } from 'react';
import { ports } from '../data/ports';
import type { RiskLevel } from '../types';

interface Props {
  onUsePort: (port: number) => void;
}

const RISK_STYLES: Record<RiskLevel, string> = {
  high: 'bg-red-500/15 text-red-300',
  medium: 'bg-amber-400/15 text-amber-300',
  low: 'bg-emerald-500/15 text-emerald-300',
  info: 'bg-slate-500/15 text-slate-300',
};

const RISK_FILTERS: { value: RiskLevel | 'all'; label: string }[] = [
  { value: 'all', label: 'Todas' },
  { value: 'high', label: 'Alto' },
  { value: 'medium', label: 'Médio' },
  { value: 'low', label: 'Baixo' },
];

export default function PortReference({ onUsePort }: Props) {
  const [query, setQuery] = useState('');
  const [risk, setRisk] = useState<RiskLevel | 'all'>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ports.filter((p) => {
      if (risk !== 'all' && p.risk !== risk) return false;
      if (!q) return true;
      return (
        String(p.port).includes(q) ||
        p.service.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
      );
    });
  }, [query, risk]);

  return (
    <section className="panel space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="panel-title">Referência de portas</h2>
        <span className="font-mono text-xs text-slate-500">{filtered.length} portas</span>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          className="input sm:max-w-xs"
          placeholder="🔎 porta, serviço ou descrição…"
          value={query}
          spellCheck={false}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div className="flex gap-1">
          {RISK_FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => setRisk(f.value)}
              className={`rounded-md px-3 py-1 font-mono text-xs transition ${
                risk === f.value
                  ? 'bg-emerald-400/15 text-emerald-200'
                  : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="max-h-96 overflow-y-auto rounded-lg border border-emerald-500/10">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="sticky top-0 bg-black/90 backdrop-blur">
            <tr className="font-mono text-xs uppercase tracking-wider text-slate-500">
              <th className="px-3 py-2">Porta</th>
              <th className="px-3 py-2">Serviço</th>
              <th className="hidden px-3 py-2 md:table-cell">Descrição</th>
              <th className="px-3 py-2">Risco</th>
              <th className="px-3 py-2 text-right">Ação</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => (
              <tr key={p.port} className="border-t border-emerald-500/5 hover:bg-emerald-400/5">
                <td className="px-3 py-2 font-mono text-emerald-300">{p.port}</td>
                <td className="px-3 py-2 font-mono text-slate-200">{p.service}</td>
                <td className="hidden px-3 py-2 text-slate-400 md:table-cell">{p.description}</td>
                <td className="px-3 py-2">
                  <span
                    className={`rounded px-2 py-0.5 font-mono text-[10px] uppercase ${RISK_STYLES[p.risk]}`}
                  >
                    {p.risk}
                  </span>
                </td>
                <td className="px-3 py-2 text-right">
                  <button
                    type="button"
                    onClick={() => onUsePort(p.port)}
                    className="rounded border border-emerald-500/30 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-emerald-300 transition hover:bg-emerald-400/10"
                  >
                    usar
                  </button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={5} className="px-3 py-6 text-center font-mono text-xs text-slate-500">
                  Nada encontrado.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
