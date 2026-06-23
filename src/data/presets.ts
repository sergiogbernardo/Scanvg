import type { Preset } from '../types';

// Port presets carried over from the original portscan project. Each preset is a
// human-friendly bundle of ports that feeds the command builder.
export const presets: Preset[] = [
  {
    id: 'quick',
    label: 'Quick (20 portas)',
    ports: '21,22,23,25,53,80,110,143,443,445,993,995,1433,1521,2049,3306,3389,5432,5900,8080',
    description: 'Portas mais comuns — varredura rápida.',
  },
  {
    id: 'web',
    label: 'Web',
    ports: '80,443,8080,8443,3000,5000,8000,8081,8888,9090,9000,9443,4200,5173',
    description: 'Servidores web e proxies.',
  },
  {
    id: 'database',
    label: 'Database',
    ports: '1433,1521,3306,5432,6379,27017,27018,27019,9200,11211,9042',
    description: 'Bancos relacionais e NoSQL.',
  },
  {
    id: 'mail',
    label: 'Mail',
    ports: '25,110,143,465,587,993,995,2525',
    description: 'Servidores de email.',
  },
  {
    id: 'remote',
    label: 'Remote Access',
    ports: '22,23,3389,5900,5901,5800,5631,5938',
    description: 'Acesso remoto (SSH, Telnet, RDP, VNC).',
  },
  {
    id: 'top100',
    label: 'Top 100 (nmap)',
    ports: '--top-ports 100',
    description: 'As 100 portas mais frequentes segundo o nmap.',
  },
  {
    id: 'all',
    label: 'All (1-65535)',
    ports: '1-65535',
    description: 'Todas as portas TCP — pode levar minutos.',
  },
];
