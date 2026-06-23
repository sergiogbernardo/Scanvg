import type { ScanConfig, Tool } from '../types';
import { presets } from '../data/presets';
import { isMetaSpec } from './ports';

export interface FlagDoc {
  flag: string;
  meaning: string;
}

export interface CommandResult {
  command: string | null;
  note?: string;
  flags: FlagDoc[];
  needsRoot: boolean;
}

const TARGET_PLACEHOLDER = '<alvo>';

/** Tools that make sense for the chosen scan type. */
export function toolsForScanType(scanType: ScanConfig['scanType']): Tool[] {
  if (scanType === 'discovery') return ['nmap', 'arp-scan', 'netdiscover', 'fping'];
  return ['nmap', 'masscan', 'rustscan'];
}

export const TOOL_LABELS: Record<Tool, string> = {
  nmap: 'nmap',
  masscan: 'masscan',
  rustscan: 'rustscan',
  'arp-scan': 'arp-scan',
  netdiscover: 'netdiscover',
  fping: 'fping',
};

function resolvePortSpec(config: ScanConfig): string {
  if (config.portsMode === 'preset') {
    const preset = presets.find((p) => p.id === config.presetId);
    return preset ? preset.ports.trim() : '';
  }
  return config.customPorts.trim();
}

function target(config: ScanConfig): string {
  return config.target.trim() || TARGET_PLACEHOLDER;
}

function isCidrOrRange(value: string): boolean {
  return value.includes('/') || value.includes('-');
}

function buildNmap(config: ScanConfig, spec: string): CommandResult {
  const parts = ['nmap'];
  const flags: FlagDoc[] = [];
  const needsRoot = config.scanType === 'syn' || config.scanType === 'udp' || config.osDetection;

  switch (config.scanType) {
    case 'syn':
      parts.push('-sS');
      flags.push({ flag: '-sS', meaning: 'SYN scan (half-open). Rápido e discreto, exige root.' });
      break;
    case 'udp':
      parts.push('-sU');
      flags.push({ flag: '-sU', meaning: 'UDP scan. Lento e exige root.' });
      break;
    case 'discovery':
      parts.push('-sn');
      flags.push({ flag: '-sn', meaning: 'Host discovery (ping scan), sem varrer portas.' });
      break;
    default:
      parts.push('-sT');
      flags.push({ flag: '-sT', meaning: 'TCP connect scan. Não exige root.' });
  }

  parts.push(`-T${config.timing}`);
  flags.push({ flag: `-T${config.timing}`, meaning: `Velocidade/agressividade (0 lento … 5 insano).` });

  if (config.scanType !== 'discovery') {
    if (config.serviceDetection) {
      parts.push('-sV');
      flags.push({ flag: '-sV', meaning: 'Detecta versão do serviço por banner.' });
    }
    if (config.osDetection) {
      parts.push('-O');
      flags.push({ flag: '-O', meaning: 'Detecção de sistema operacional (exige root).' });
    }
    if (spec) {
      if (isMetaSpec(spec)) {
        parts.push(spec);
        flags.push({ flag: spec, meaning: 'Conjunto de portas mais frequentes do nmap.' });
      } else if (spec === '1-65535') {
        parts.push('-p-');
        flags.push({ flag: '-p-', meaning: 'Todas as 65535 portas TCP.' });
      } else {
        parts.push(`-p ${spec}`);
        flags.push({ flag: '-p', meaning: 'Portas a varrer.' });
      }
    }
  }

  parts.push(target(config));
  return { command: parts.join(' '), flags, needsRoot };
}

function buildMasscan(config: ScanConfig, spec: string): CommandResult {
  if (isMetaSpec(spec) || !spec) {
    return {
      command: null,
      note: 'masscan precisa de portas explícitas — escolha um preset com lista de portas ou use Custom.',
      flags: [],
      needsRoot: true,
    };
  }
  const ports = spec === '1-65535' ? '0-65535' : spec;
  const command = `sudo masscan ${target(config)} -p${ports} --rate=${config.rate}`;
  return {
    command,
    flags: [
      { flag: '-p', meaning: 'Portas a varrer.' },
      { flag: '--rate', meaning: `Pacotes por segundo (${config.rate}). Cuidado em redes de terceiros.` },
      { flag: 'sudo', meaning: 'masscan usa sockets raw e exige privilégios.' },
    ],
    needsRoot: true,
  };
}

function buildRustscan(config: ScanConfig, spec: string): CommandResult {
  if (isMetaSpec(spec) || !spec) {
    return {
      command: null,
      note: 'rustscan precisa de portas explícitas — escolha um preset com lista de portas ou use Custom.',
      flags: [],
      needsRoot: false,
    };
  }
  const isRange = /^\d+-\d+$/.test(spec);
  const portFlag = isRange ? `-r ${spec}` : `-p ${spec}`;
  const sv = config.serviceDetection ? ' -- -sV' : '';
  const command = `rustscan -a ${target(config)} ${portFlag}${sv}`;
  return {
    command,
    flags: [
      { flag: '-a', meaning: 'Endereço(s) alvo.' },
      { flag: isRange ? '-r' : '-p', meaning: 'Portas a varrer.' },
      ...(config.serviceDetection ? [{ flag: '-- -sV', meaning: 'Repassa ao nmap para detectar versão.' }] : []),
    ],
    needsRoot: false,
  };
}

function buildArpScan(config: ScanConfig): CommandResult {
  const t = config.target.trim();
  const arg = t ? (isCidrOrRange(t) ? t : t) : '--localnet';
  const command = `sudo arp-scan ${arg}`;
  return {
    command,
    note: t ? undefined : 'Sem alvo, usa --localnet (a sub-rede da sua interface).',
    flags: [
      { flag: 'sudo', meaning: 'arp-scan injeta pacotes ARP e exige privilégios.' },
      { flag: '--localnet', meaning: 'Varre toda a sub-rede local da interface.' },
    ],
    needsRoot: true,
  };
}

function buildNetdiscover(config: ScanConfig): CommandResult {
  const t = config.target.trim() || '192.168.1.0/24';
  return {
    command: `sudo netdiscover -r ${t}`,
    note: config.target.trim() ? undefined : 'Exemplo com 192.168.1.0/24 — troque pela sua sub-rede.',
    flags: [
      { flag: '-r', meaning: 'Range/sub-rede a varrer (CIDR).' },
      { flag: 'sudo', meaning: 'netdiscover usa ARP e exige privilégios.' },
    ],
    needsRoot: true,
  };
}

function buildFping(config: ScanConfig): CommandResult {
  const t = config.target.trim() || '192.168.1.0/24';
  return {
    command: `fping -a -g ${t}`,
    note: config.target.trim() ? undefined : 'Exemplo com 192.168.1.0/24 — troque pela sua sub-rede.',
    flags: [
      { flag: '-a', meaning: 'Mostra apenas hosts que responderam.' },
      { flag: '-g', meaning: 'Gera a lista de IPs a partir do range/CIDR.' },
    ],
    needsRoot: false,
  };
}

export function buildCommand(tool: Tool, config: ScanConfig): CommandResult {
  const spec = resolvePortSpec(config);
  switch (tool) {
    case 'nmap':
      return buildNmap(config, spec);
    case 'masscan':
      return buildMasscan(config, spec);
    case 'rustscan':
      return buildRustscan(config, spec);
    case 'arp-scan':
      return buildArpScan(config);
    case 'netdiscover':
      return buildNetdiscover(config);
    case 'fping':
      return buildFping(config);
  }
}
