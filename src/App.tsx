import { useState } from 'react';
import MatrixRain from './components/MatrixRain';
import TopBar from './components/TopBar';
import Hero from './components/Hero';
import CommandBuilder from './components/CommandBuilder';
import CommandOutput from './components/CommandOutput';
import NetworkPanel from './components/NetworkPanel';
import PortReference from './components/PortReference';
import type { ScanConfig } from './types';

const DEFAULT_CONFIG: ScanConfig = {
  target: '',
  scanType: 'connect',
  portsMode: 'preset',
  presetId: 'quick',
  customPorts: '80,443',
  serviceDetection: true,
  osDetection: false,
  timing: 4,
  rate: 1000,
};

export default function App() {
  const [config, setConfig] = useState<ScanConfig>(DEFAULT_CONFIG);

  // Sending a port from the reference table switches the builder to custom mode,
  // appending it if not already present.
  const usePort = (port: number) => {
    setConfig((prev) => {
      const current = prev.portsMode === 'custom' ? prev.customPorts : '';
      const list = current
        .split(',')
        .map((p) => p.trim())
        .filter(Boolean);
      if (!list.includes(String(port))) list.push(String(port));
      return {
        ...prev,
        scanType: prev.scanType === 'discovery' ? 'connect' : prev.scanType,
        portsMode: 'custom',
        customPorts: list.join(','),
      };
    });
    document.getElementById('builder')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-black text-slate-100">
      <MatrixRain />
      <div className="relative z-10">
        <TopBar />
        <Hero />

        <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 lg:px-6">
          <section id="builder" className="grid gap-6 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
            <CommandBuilder config={config} onChange={setConfig} />
            <CommandOutput config={config} />
          </section>

          <NetworkPanel />

          <PortReference onUsePort={usePort} />
        </main>

        <footer className="border-t border-emerald-500/10 py-6 text-center text-sm text-slate-500">
          <p className="font-mono">
            © {new Date().getFullYear()} Sergio Bernardo · Scanvg · uso ético apenas
          </p>
        </footer>
      </div>
    </div>
  );
}
