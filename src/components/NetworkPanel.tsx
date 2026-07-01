import { useEffect, useMemo, useState } from 'react';
import { parseCidr } from '../lib/cidr';

export default function NetworkPanel() {
  return (
    <section className="space-y-3">
      <h2 className="panel-title px-1">Sua rede</h2>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <PublicIpCard />
        <ClientCard />
        <LocalIpCard />
        <CidrCard />
      </div>
      <p className="px-1 font-mono text-[11px] text-slate-500">
        O navegador não enxerga os outros dispositivos da LAN. Para listá-los, gere um comando de{' '}
        <span className="text-emerald-300/80">Host discovery</span> acima e rode no seu terminal.
      </p>
    </section>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="panel space-y-3 p-4">
      <h3 className="font-mono text-xs uppercase tracking-wider text-emerald-300/70">{title}</h3>
      {children}
    </div>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3 text-sm">
      <span className="flex-none font-mono text-xs text-slate-500">{label}</span>
      <span className="min-w-0 break-words text-right font-mono text-slate-200">{value}</span>
    </div>
  );
}

interface PublicIp {
  ip?: string;
  city?: string;
  region?: string;
  country_name?: string;
  org?: string;
  asn?: string;
}

function PublicIpCard() {
  const [state, setState] = useState<'loading' | 'ok' | 'error'>('loading');
  const [data, setData] = useState<PublicIp>({});

  useEffect(() => {
    let active = true;
    fetch('https://ipapi.co/json/')
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('http'))))
      .then((json: PublicIp) => {
        if (!active) return;
        setData(json);
        setState('ok');
      })
      .catch(() => active && setState('error'));
    return () => {
      active = false;
    };
  }, []);

  return (
    <Card title="IP público">
      {state === 'loading' && <p className="font-mono text-sm text-slate-500">consultando…</p>}
      {state === 'error' && (
        <p className="font-mono text-xs text-amber-300/80">
          Não foi possível consultar (rede ou limite da API).
        </p>
      )}
      {state === 'ok' && (
        <div className="space-y-1.5">
          <Row label="ip" value={data.ip ?? '—'} />
          <Row label="org" value={data.org ?? '—'} />
          <Row label="asn" value={data.asn ?? '—'} />
          <Row
            label="local"
            value={[data.city, data.region, data.country_name].filter(Boolean).join(', ') || '—'}
          />
        </div>
      )}
    </Card>
  );
}

function ClientCard() {
  const info = useMemo(() => {
    const nav = navigator as Navigator & {
      deviceMemory?: number;
      connection?: { effectiveType?: string; downlink?: number };
    };
    return {
      platform: nav.platform || '—',
      language: nav.language || '—',
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || '—',
      screen: `${window.screen.width}×${window.screen.height}`,
      cores: nav.hardwareConcurrency ? `${nav.hardwareConcurrency}` : '—',
      memory: nav.deviceMemory ? `${nav.deviceMemory} GB` : '—',
      connection: nav.connection?.effectiveType
        ? `${nav.connection.effectiveType}${nav.connection.downlink ? ` · ~${nav.connection.downlink} Mb/s` : ''}`
        : '—',
      hasDownlink: Boolean(nav.connection?.downlink),
    };
  }, []);

  return (
    <Card title="Cliente / browser">
      <div className="space-y-1.5">
        <Row label="plataforma" value={info.platform} />
        <Row label="idioma" value={info.language} />
        <Row label="timezone" value={info.timezone} />
        <Row label="tela" value={info.screen} />
        <Row label="cpu" value={`${info.cores} cores lógicos`} />
        <Row label="conexão" value={info.connection} />
      </div>
      {info.hasDownlink && (
        <p className="pt-1 font-mono text-[11px] leading-relaxed text-slate-500">
          A banda é uma estimativa limitada pelo navegador (≈10 Mb/s no máximo) — não reflete a
          velocidade real do link.
        </p>
      )}
    </Card>
  );
}

function LocalIpCard() {
  const [ips, setIps] = useState<string[]>([]);
  const [done, setDone] = useState(false);

  useEffect(() => {
    let active = true;
    const found = new Set<string>();

    let pc: RTCPeerConnection;
    try {
      pc = new RTCPeerConnection({ iceServers: [] });
    } catch {
      window.setTimeout(() => active && setDone(true), 0);
      return;
    }

    pc.createDataChannel('x');
    pc.onicecandidate = (e) => {
      if (!active) return;
      if (!e.candidate) {
        setDone(true);
        pc.close();
        return;
      }
      const match = e.candidate.candidate.match(/(\d{1,3}(?:\.\d{1,3}){3})|([a-z0-9-]+\.local)/i);
      if (match) {
        found.add(match[0]);
        setIps([...found]);
      }
    };
    pc.createOffer()
      .then((o) => pc.setLocalDescription(o))
      .catch(() => active && setDone(true));

    const timer = window.setTimeout(() => active && setDone(true), 2500);
    return () => {
      active = false;
      window.clearTimeout(timer);
      try {
        pc.close();
      } catch {
        /* noop */
      }
    };
  }, []);

  const masked = ips.length > 0 && ips.every((ip) => ip.endsWith('.local'));

  return (
    <Card title="IP local (WebRTC)">
      {ips.length > 0 ? (
        <div className="space-y-1.5">
          {ips.map((ip) => (
            <Row key={ip} label="candidato" value={ip} />
          ))}
          {masked && (
            <p className="pt-1 font-mono text-[11px] text-slate-500">
              Mascarado via mDNS — o navegador esconde seu IP real.
            </p>
          )}
        </div>
      ) : (
        <p className="font-mono text-xs text-slate-500">
          {done ? 'Seu navegador não expôs nenhum IP local.' : 'detectando…'}
        </p>
      )}
    </Card>
  );
}

function CidrCard() {
  const [value, setValue] = useState('192.168.1.0/24');
  const info = useMemo(() => parseCidr(value), [value]);

  return (
    <Card title="Calculadora CIDR">
      <input
        className="input"
        value={value}
        spellCheck={false}
        placeholder="192.168.1.0/24"
        onChange={(e) => setValue(e.target.value)}
      />
      {info ? (
        <div className="space-y-1.5">
          <Row label="rede" value={info.network} />
          <Row label="broadcast" value={info.broadcast} />
          <Row label="máscara" value={info.netmask} />
          <Row label="range" value={`${info.firstHost} – ${info.lastHost}`} />
          <Row label="hosts" value={info.usableHosts.toLocaleString('pt-BR')} />
        </div>
      ) : (
        <p className="font-mono text-xs text-amber-300/80">CIDR inválido — ex.: 10.0.0.0/8</p>
      )}
    </Card>
  );
}
