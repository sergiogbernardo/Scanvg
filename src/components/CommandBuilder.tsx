import type { ScanConfig, ScanType } from '../types';
import { presets } from '../data/presets';
import { isLikelyValidTarget } from '../lib/ports';

interface Props {
  config: ScanConfig;
  onChange: (next: ScanConfig) => void;
}

const SCAN_TYPES: { value: ScanType; label: string; hint: string }[] = [
  { value: 'connect', label: 'TCP connect', hint: 'Sem root' },
  { value: 'syn', label: 'SYN', hint: 'Root' },
  { value: 'udp', label: 'UDP', hint: 'Root' },
  { value: 'discovery', label: 'Host discovery', hint: 'Achar dispositivos' },
];

export default function CommandBuilder({ config, onChange }: Props) {
  const set = <K extends keyof ScanConfig>(key: K, value: ScanConfig[K]) =>
    onChange({ ...config, [key]: value });

  const targetInvalid = config.target.trim().length > 0 && !isLikelyValidTarget(config.target);
  const isDiscovery = config.scanType === 'discovery';

  return (
    <div className="panel space-y-5">
      <h2 className="panel-title">Montar comando</h2>

      <div>
        <label className="field-label" htmlFor="target">
          Alvo — IP, host ou CIDR
        </label>
        <input
          id="target"
          className="input"
          placeholder="scanme.nmap.org  ·  192.168.1.0/24"
          value={config.target}
          spellCheck={false}
          onChange={(e) => set('target', e.target.value)}
        />
        {targetInvalid && (
          <p className="mt-1 font-mono text-xs text-amber-400/80">
            Alvo com formato estranho — confira (sem espaços).
          </p>
        )}
      </div>

      <div>
        <span className="field-label">Tipo de scan</span>
        <div className="grid grid-cols-2 gap-2">
          {SCAN_TYPES.map((t) => {
            const active = config.scanType === t.value;
            return (
              <button
                key={t.value}
                type="button"
                onClick={() => set('scanType', t.value)}
                className={`rounded-lg border px-3 py-2 text-left transition ${
                  active
                    ? 'border-emerald-400/60 bg-emerald-400/10'
                    : 'border-emerald-500/15 bg-black/40 hover:border-emerald-400/30'
                }`}
              >
                <span className="block font-mono text-sm text-slate-100">{t.label}</span>
                <span className="block font-mono text-[10px] uppercase tracking-wider text-slate-500">
                  {t.hint}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {!isDiscovery && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="field-label mb-0">Portas</span>
            <div className="flex gap-1 font-mono text-xs">
              {(['preset', 'custom'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => set('portsMode', mode)}
                  className={`rounded px-2 py-1 transition ${
                    config.portsMode === mode
                      ? 'bg-emerald-400/15 text-emerald-300'
                      : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  {mode === 'preset' ? 'Presets' : 'Custom'}
                </button>
              ))}
            </div>
          </div>

          {config.portsMode === 'preset' ? (
            <div className="flex flex-wrap gap-2">
              {presets.map((p) => {
                const active = config.presetId === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    title={p.description}
                    onClick={() => set('presetId', p.id)}
                    className={`rounded-full border px-3 py-1 font-mono text-xs transition ${
                      active
                        ? 'border-emerald-400/60 bg-emerald-400/10 text-emerald-200'
                        : 'border-emerald-500/15 text-slate-400 hover:border-emerald-400/30'
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
          ) : (
            <input
              className="input"
              placeholder="80,443,3000-4000"
              value={config.customPorts}
              spellCheck={false}
              onChange={(e) => set('customPorts', e.target.value)}
            />
          )}
        </div>
      )}

      {!isDiscovery && (
        <div className="grid grid-cols-2 gap-3">
          <Toggle
            label="Detecção de serviço (-sV)"
            checked={config.serviceDetection}
            onChange={(v) => set('serviceDetection', v)}
          />
          <Toggle
            label="Detecção de SO (-O)"
            checked={config.osDetection}
            onChange={(v) => set('osDetection', v)}
          />
        </div>
      )}

      <div>
        <label className="field-label" htmlFor="timing">
          Timing nmap — T{config.timing}
        </label>
        <input
          id="timing"
          type="range"
          min={0}
          max={5}
          value={config.timing}
          onChange={(e) => set('timing', Number(e.target.value))}
          className="w-full accent-emerald-400"
        />
      </div>

      <div>
        <label className="field-label" htmlFor="rate">
          Rate masscan — {config.rate} pkt/s
        </label>
        <input
          id="rate"
          type="range"
          min={100}
          max={100000}
          step={100}
          value={config.rate}
          onChange={(e) => set('rate', Number(e.target.value))}
          className="w-full accent-emerald-400"
        />
      </div>
    </div>
  );
}

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-left transition ${
        checked
          ? 'border-emerald-400/60 bg-emerald-400/10'
          : 'border-emerald-500/15 bg-black/40 hover:border-emerald-400/30'
      }`}
    >
      <span
        className={`flex h-4 w-4 flex-none items-center justify-center rounded border text-[10px] ${
          checked ? 'border-emerald-400 bg-emerald-400 text-black' : 'border-slate-600 text-transparent'
        }`}
      >
        ✓
      </span>
      <span className="font-mono text-xs text-slate-200">{label}</span>
    </button>
  );
}
