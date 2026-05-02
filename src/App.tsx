import { useState, useEffect, useRef, useCallback } from 'react';
import type { Page, SystemHealth, SystemInfo } from './types';
import { api } from './api';
import Dashboard from './pages/Dashboard';
import Processes from './pages/Processes';
import Terminal from './pages/Terminal';
import Files from './pages/Files';
import Network from './pages/Network';
import Settings from './pages/Settings';

const NAV_ITEMS: { id: Page; label: string; icon: string }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: '⬡' },
  { id: 'processes', label: 'Processes', icon: '⚙' },
  { id: 'terminal', label: 'Terminal', icon: '❯_' },
  { id: 'files', label: 'Files', icon: '📁' },
  { id: 'network', label: 'Network', icon: '◉' },
  { id: 'settings', label: 'Controls', icon: '⚡' },
];

const PAGE_TITLES: Record<Page, string> = {
  dashboard: 'System Dashboard',
  processes: 'Process Manager',
  terminal: 'Terminal',
  files: 'File Explorer',
  network: 'Network Monitor',
  settings: 'System Controls',
};

const DEFAULT_HEALTH: SystemHealth = {
  cpu: { usage_percent: 0, per_core: [], cores_physical: 0, cores_logical: 0, freq_current: 0, freq_max: 0 },
  memory: { total_gb: 0, used_gb: 0, available_gb: 0, percent: 0 },
  swap: { total_gb: 0, used_gb: 0, percent: 0 },
  disk: { total_gb: 0, used_gb: 0, free_gb: 0, percent: 0 },
  battery: null,
  temperatures: {},
  uptime_seconds: 0,
};

function App() {
  const [page, setPage] = useState<Page>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [health, setHealth] = useState<SystemHealth>(DEFAULT_HEALTH);
  const [sysInfo, setSysInfo] = useState<SystemInfo | null>(null);
  const [connected, setConnected] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => { api.getSysInfo().then(setSysInfo).catch(console.error); }, []);

  const connectWs = useCallback(() => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const ws = new WebSocket(`${protocol}//${window.location.host}/ws/monitor`);
    ws.onopen = () => setConnected(true);
    ws.onmessage = (e) => { try { const msg = JSON.parse(e.data); if (msg.type === 'health') setHealth(msg.data); } catch {} };
    ws.onclose = () => { setConnected(false); setTimeout(connectWs, 3000); };
    ws.onerror = () => ws.close();
    wsRef.current = ws;
  }, []);

  useEffect(() => { connectWs(); return () => wsRef.current?.close(); }, [connectWs]);

  useEffect(() => {
    if (connected) return;
    const id = setInterval(() => { api.getHealth().then(setHealth).catch(() => {}); }, 3000);
    return () => clearInterval(id);
  }, [connected]);

  const navigate = (p: Page) => { setPage(p); setSidebarOpen(false); };

  const renderPage = () => {
    switch (page) {
      case 'dashboard': return <Dashboard health={health} sysInfo={sysInfo} />;
      case 'processes': return <Processes />;
      case 'terminal': return <Terminal />;
      case 'files': return <Files />;
      case 'network': return <Network />;
      case 'settings': return <Settings />;
    }
  };

  return (
    <div className="app-layout">
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-logo">
          <div className="logo-icon">F</div>
          <div>
            <h1>FRIDAY</h1>
            <div className="version">v2.0 • FEDORA</div>
          </div>
        </div>
        <nav className="sidebar-nav">
          {NAV_ITEMS.map((item) => (
            <div key={item.id} className={`nav-item ${page === item.id ? 'active' : ''}`} onClick={() => navigate(item.id)}>
              <span className="nav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </div>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div className="sidebar-status">
            <div className={`status-dot ${connected ? '' : 'offline'}`} />
            <span>{connected ? 'Connected' : 'Reconnecting...'}</span>
          </div>
          {sysInfo && <div style={{ marginTop: 8, fontSize: 11, color: 'var(--text-muted)' }}>{sysInfo.user}@{sysInfo.hostname}</div>}
        </div>
      </aside>

      <div className="main-area">
        <header className="top-bar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button className="mobile-menu-btn" onClick={() => setSidebarOpen(!sidebarOpen)}>☰</button>
            <h2>{PAGE_TITLES[page]}</h2>
          </div>
          <div className="top-bar-actions">
            <span style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: "'JetBrains Mono', monospace" }}>
              {new Date().toLocaleTimeString()}
            </span>
          </div>
        </header>
        <div className="page-content fade-in" key={page}>{renderPage()}</div>
      </div>

      {sidebarOpen && <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 99 }} onClick={() => setSidebarOpen(false)} />}
    </div>
  );
}

export default App;
