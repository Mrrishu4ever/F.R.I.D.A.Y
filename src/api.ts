const API_BASE = '/api';

async function fetchJson<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${url}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!response.ok) throw new Error(`API Error: ${response.status}`);
  return response.json();
}

export const api = {
  getHealth: () => fetchJson<import('./types').SystemHealth>('/health'),
  getSysInfo: () => fetchJson<import('./types').SystemInfo>('/sysinfo'),
  getProcesses: () => fetchJson<{ processes: import('./types').ProcessInfo[]; total: number }>('/processes'),
  killProcess: (pid: number) => fetchJson<{ success: boolean; message: string }>(`/processes/${pid}/kill`, { method: 'POST' }),
  getNetwork: () => fetchJson<import('./types').NetworkInfo>('/network'),
  shutdown: () => fetchJson<{ success: boolean }>('/power/shutdown', { method: 'POST' }),
  reboot: () => fetchJson<{ success: boolean }>('/power/reboot', { method: 'POST' }),
  suspend: () => fetchJson<{ success: boolean }>('/power/suspend', { method: 'POST' }),
  lock: () => fetchJson<{ success: boolean }>('/power/lock', { method: 'POST' }),
  getBrightness: () => fetchJson<{ brightness: number }>('/brightness'),
  setBrightness: (level: number) => fetchJson<{ success: boolean }>('/brightness', { method: 'POST', body: JSON.stringify({ level }) }),
  getVolume: () => fetchJson<{ volume: number }>('/volume'),
  setVolume: (level: number) => fetchJson<{ success: boolean }>('/volume', { method: 'POST', body: JSON.stringify({ level }) }),
  getFiles: (path: string = '~') => fetchJson<import('./types').FileListResponse>(`/files?path=${encodeURIComponent(path)}`),
  openFile: (path: string) => fetchJson<{ success: boolean }>('/files/open', { method: 'POST', body: JSON.stringify({ path }) }),
  screenshot: () => fetchJson<{ success: boolean; path: string }>('/actions/screenshot', { method: 'POST' }),
  launchApp: (command: string) => fetchJson<{ success: boolean }>('/actions/open-app', { method: 'POST', body: JSON.stringify({ command }) }),
};
