// ─── System Health Types ──────────────────────────────────────────────────────

export interface CpuInfo {
  usage_percent: number;
  per_core: number[];
  cores_physical: number;
  cores_logical: number;
  freq_current: number;
  freq_max: number;
}

export interface MemoryInfo {
  total_gb: number;
  used_gb: number;
  available_gb: number;
  percent: number;
}

export interface SwapInfo {
  total_gb: number;
  used_gb: number;
  percent: number;
}

export interface DiskInfo {
  total_gb: number;
  used_gb: number;
  free_gb: number;
  percent: number;
}

export interface BatteryInfo {
  percent: number;
  plugged: boolean;
  secs_left: number;
}

export interface TempEntry {
  label: string;
  current: number;
  high: number | null;
  critical: number | null;
}

export interface SystemHealth {
  cpu: CpuInfo;
  memory: MemoryInfo;
  swap: SwapInfo;
  disk: DiskInfo;
  battery: BatteryInfo | null;
  temperatures: Record<string, TempEntry[]>;
  uptime_seconds: number;
}

export interface ProcessInfo {
  pid: number;
  name: string;
  cpu_percent: number;
  memory_percent: number;
  status: string;
  username: string;
}

export interface SystemInfo {
  hostname: string;
  user: string;
  os: string;
  kernel: string;
  architecture: string;
  desktop_env: string;
  python_version: string;
  packages_installed: number;
  processor: string;
}

export interface NetworkAddress { type: string; address: string; }

export interface NetworkInterface {
  name: string;
  addresses: NetworkAddress[];
  is_up: boolean;
  speed: number | null;
  bytes_sent?: number;
  bytes_recv?: number;
}

export interface NetworkInfo {
  interfaces: NetworkInterface[];
  total_bytes_sent: number;
  total_bytes_recv: number;
  total_packets_sent: number;
  total_packets_recv: number;
}

export interface FileItem {
  name: string;
  path: string;
  is_dir: boolean;
  size: number;
  modified: number;
  hidden: boolean;
}

export interface FileListResponse {
  path: string;
  parent: string;
  items: FileItem[];
}

export interface TerminalMessage {
  id: number;
  type: 'input' | 'output' | 'error' | 'system';
  content: string;
  timestamp: number;
}

export type Page = 'dashboard' | 'processes' | 'terminal' | 'files' | 'network' | 'settings';
