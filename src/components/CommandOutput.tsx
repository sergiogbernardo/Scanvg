import { useState } from 'react';
import type { ScanConfig, Tool } from '../types';
import { buildCommand, toolsForScanType, TOOL_LABELS } from '../lib/command';

interface Props {
  config: ScanConfig;
}

export default function CommandOutput({ config }: Props) {
  const [tool, setTool] = useState<Tool>('nmap');
  const [copied, setCopied] = useState(false);

  const tools = toolsForScanType(config.scanType);
  const activeTool = tools.includes(tool) ? tool : tools[0];
  const result = buildCommand(activeTool, config);

  const copy = async () => {
    if (!result.command) return;
    try {
      await navigator.clipboard.writeText(result.command);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="panel space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="panel-title">Comando gerado</h2>
        {result.needsRoot && result.command && (
          <span className="rounded-full bg-amber-400/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-amber-300/90">
            exige root
          </span>
        )}
      </div>

      <div className="flex flex-wrap gap-1">
        {tools.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTool(t)}
            className={`rounded-md px-3 py-1 font-mono text-xs transition ${
              activeTool === t
                ? 'bg-emerald-400/15 text-emerald-200'
                : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            {TOOL_LABELS[t]}
          </button>
        ))}
      </div>

      {result.command ? (
        <div className="overflow-hidden rounded-lg border border-emerald-500/20 bg-black/80">
          <div className="flex items-center justify-between gap-3 border-b border-emerald-500/10 bg-black/40 px-3 py-1.5">
            <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
              {TOOL_LABELS[activeTool]}
            </span>
            <button
              type="button"
              onClick={copy}
              className="flex-none rounded-md border border-emerald-500/30 bg-black/70 px-2 py-1 font-mono text-[10px] uppercase tracking-wider text-emerald-300 transition hover:bg-emerald-400/10"
            >
              {copied ? 'copiado ✓' : 'copiar'}
            </button>
          </div>
          <div className="overflow-x-auto p-4">
            <code className="block whitespace-pre-wrap break-all font-mono text-sm text-emerald-200">
              <span className="select-none text-slate-600">$ </span>
              {result.command}
            </code>
          </div>
        </div>
      ) : (
        <p className="rounded-lg border border-amber-400/20 bg-amber-400/5 p-4 font-mono text-xs text-amber-200/80">
          {result.note}
        </p>
      )}

      {result.command && result.note && (
        <p className="font-mono text-xs text-slate-500">{result.note}</p>
      )}

      {result.flags.length > 0 && (
        <div className="space-y-1.5">
          <p className="field-label">O que cada flag faz</p>
          <ul className="space-y-1">
            {result.flags.map((f) => (
              <li key={f.flag} className="flex gap-3 text-sm">
                <code className="flex-none font-mono text-emerald-300/90">{f.flag}</code>
                <span className="text-slate-400">{f.meaning}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="border-t border-emerald-500/10 pt-3 font-mono text-[11px] leading-relaxed text-slate-500">
        ⚠ Use apenas em redes e sistemas que você tem autorização para testar. O Scanvg só monta o
        comando — quem executa é você, no seu terminal.
      </p>
    </div>
  );
}
