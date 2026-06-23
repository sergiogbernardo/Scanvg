// Shared types for the command builder.

export type ScanType = 'connect' | 'syn' | 'udp' | 'discovery';

export type PortsMode = 'preset' | 'custom';

export type Tool = 'nmap' | 'masscan' | 'rustscan' | 'arp-scan' | 'netdiscover' | 'fping';

export interface ScanConfig {
  target: string;
  scanType: ScanType;
  portsMode: PortsMode;
  presetId: string;
  customPorts: string;
  serviceDetection: boolean;
  osDetection: boolean;
  timing: number; // nmap -T0..5
  rate: number; // masscan packets/s
}

export interface Preset {
  id: string;
  label: string;
  ports: string;
  description: string;
}

export type RiskLevel = 'high' | 'medium' | 'low' | 'info';

export interface PortInfo {
  port: number;
  service: string;
  description: string;
  risk: RiskLevel;
}
