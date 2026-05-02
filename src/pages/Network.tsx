import { useState, useEffect, useCallback } from 'react';
import type { NetworkInfo } from '../types';
import { api } from '../api';

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1073741824) return `${(bytes / 1048576).toFixed(1)} MB`;
  return `${(bytes / 1073741824).toFixed(2)} GB`;
}

export default function Network() {
  const [network, setNetwork] = useState<NetworkInfo | null>(null);
  const fetchNetwork = useCallback(async () => { try { setNetwork(await api.getNetwork()); } catch {} }, []);
  useEffect(() => { fetchNetwork(); const id = setInterval(fetchNetwork, 5000); return () => clearInterval(id); }, [fetchNetwork]);

  if (!network) return <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: 40 }}>Loading network data...</div>;

  return (
    <div className="slide-up">
      <div className="stats-grid" style={{ marginBottom: 24 }}>
        <div className="card">
          <div className="card-header"><span className="card-title">Total Sent</span></div>
          <div className="card-value" style={{ fontSize: 22 }}>{formatBytes(network.total_bytes_sent)}</div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{network.total_packets_sent.toLocaleString()} packets</div>
        </div>
        <div className="card">
          <div className="card-header"><span className="card-title">Total Received</span></div>
          <div className="card-value" style={{ fontSize: 22 }}>{formatBytes(network.total_bytes_recv)}</div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{network.total_packets_recv.toLocaleString()} packets</div>
        </div>
        <div className="card">
          <div className="card-header"><span className="card-title">Interfaces</span></div>
          <div className="card-value" style={{ fontSize: 22 }}>{network.interfaces.length}</div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{network.interfaces.filter(i => i.is_up).length} active</div>
        </div>
      </div>
      <h3 style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: 1.5, color: 'var(--text-secondary)', marginBottom: 16 }}>Network Interfaces</h3>
      {network.interfaces.map(iface => (
        <div key={iface.name} className="net-iface-card">
          <div className={`net-iface-icon ${iface.is_up ? 'up' : 'down'}`}>
            {iface.name.startsWith('wl') ? '📶' : iface.name.startsWith('lo') ? '🔄' : iface.name.startsWith('docker') || iface.name.startsWith('br-') ? '🐳' : '🔌'}
          </div>
          <div className="net-info">
            <div className="iface-name">
              {iface.name}
              <span style={{ marginLeft: 8, fontSize: 10, padding: '2px 6px', borderRadius: 4, background: iface.is_up ? 'rgba(0,230,138,0.15)' : 'var(--danger-dim)', color: iface.is_up ? 'var(--success)' : 'var(--danger)' }}>{iface.is_up ? 'UP' : 'DOWN'}</span>
            </div>
            {iface.addresses.filter(a => a.type === 'IPv4').map((addr, i) => <div key={i} className="iface-addr">{addr.address}</div>)}
            {iface.speed && iface.speed > 0 && <div className="iface-addr" style={{ color: 'var(--text-muted)' }}>{iface.speed} Mbps</div>}
          </div>
          <div className="net-stats">
            {iface.bytes_sent !== undefined && (<><div>↑ {formatBytes(iface.bytes_sent)}</div><div>↓ {formatBytes(iface.bytes_recv || 0)}</div></>)}
          </div>
        </div>
      ))}
    </div>
  );
}
