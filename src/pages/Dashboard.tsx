import React from 'react';
import type { SystemHealth, SystemInfo } from '../types';
import { api } from '../api';

interface Props {
  health: SystemHealth;
  sysInfo: SystemInfo | null;
}

function CircularGauge({ value, label, color = 'var(--accent)', size = 100 }: { value: number; label: string; color?: string; size?: number }) {
  const strokeWidth = 6;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;

  return (
    <div className="gauge-container" style={{ width: size, height: size }}>
      <svg className="gauge-svg" width={size} height={size}>
        <circle className="gauge-bg" cx={size / 2} cy={size / 2} r={radius} strokeWidth={strokeWidth} />
        <circle
          className="gauge-fill"
          cx={size / 2} cy={size / 2} r={radius}
          strokeWidth={strokeWidth}
          stroke={color}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ filter: `drop-shadow(0 0 6px ${color})` }}
        />
      </svg>
      <div className="gauge-text">
        <div className="gauge-percent">{Math.round(value)}</div>
        <div className="gauge-label">{label}</div>
      </div>
    </div>
  );
}

function formatUptime(seconds: number): string {
  const days = Math.floor(seconds / 86400);
  const hrs = Math.floor((seconds % 86400) / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  if (days > 0) return `${days}d ${hrs}h ${mins}m`;
  return `${hrs}h ${mins}m`;
}

function getProgressClass(percent: number): string {
  if (percent > 85) return 'danger';
  if (percent > 60) return 'accent';
  return 'success';
}

export default function Dashboard({ health, sysInfo }: Props) {
  const handlePowerAction = async (action: 'shutdown' | 'reboot' | 'suspend' | 'lock') => {
    const labels = { shutdown: 'SHUTDOWN', reboot: 'REBOOT', suspend: 'SUSPEND', lock: 'LOCK SCREEN' };
    if (action === 'lock') {
      await api.lock();
      return;
    }
    if (confirm(`Are you sure you want to ${labels[action]} the system?`)) {
      try {
        await api[action]();
      } catch (e) {
        console.error(e);
      }
    }
  };

  return (
    <div className="slide-up">
      {/* Stats cards */}
      <div className="stats-grid">
        <div className="card">
          <div className="card-header">
            <span className="card-title">CPU Usage</span>
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
              {health.cpu.cores_logical} cores
            </span>
          </div>
          <div className="card-value">
            {health.cpu.usage_percent.toFixed(1)}<span className="unit">%</span>
          </div>
          <div className="progress-track">
            <div className={`progress-fill ${getProgressClass(health.cpu.usage_percent)}`}
              style={{ width: `${health.cpu.usage_percent}%` }} />
          </div>
          {health.cpu.freq_current > 0 && (
            <div style={{ marginTop: 8, fontSize: 11, color: 'var(--text-muted)', fontFamily: "'JetBrains Mono', monospace" }}>
              {health.cpu.freq_current} MHz
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <span className="card-title">Memory</span>
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
              {health.memory.total_gb} GB
            </span>
          </div>
          <div className="card-value">
            {health.memory.percent.toFixed(1)}<span className="unit">%</span>
          </div>
          <div className="progress-track">
            <div className={`progress-fill ${getProgressClass(health.memory.percent)}`}
              style={{ width: `${health.memory.percent}%` }} />
          </div>
          <div style={{ marginTop: 8, fontSize: 11, color: 'var(--text-muted)', fontFamily: "'JetBrains Mono', monospace" }}>
            {health.memory.used_gb} / {health.memory.total_gb} GB
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <span className="card-title">Disk</span>
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
              {health.disk.total_gb} GB
            </span>
          </div>
          <div className="card-value">
            {health.disk.percent.toFixed(1)}<span className="unit">%</span>
          </div>
          <div className="progress-track">
            <div className={`progress-fill ${getProgressClass(health.disk.percent)}`}
              style={{ width: `${health.disk.percent}%` }} />
          </div>
          <div style={{ marginTop: 8, fontSize: 11, color: 'var(--text-muted)', fontFamily: "'JetBrains Mono', monospace" }}>
            {health.disk.free_gb} GB free
          </div>
        </div>

        {health.battery && (
          <div className="card">
            <div className="card-header">
              <span className="card-title">Battery</span>
              <span style={{ fontSize: 14 }}>{health.battery.plugged ? '⚡' : '🔋'}</span>
            </div>
            <div className="card-value">
              {Math.round(health.battery.percent)}<span className="unit">%</span>
            </div>
            <div className="progress-track">
              <div className={`progress-fill ${health.battery.percent < 20 ? 'danger' : 'success'}`}
                style={{ width: `${health.battery.percent}%` }} />
            </div>
            <div style={{ marginTop: 8, fontSize: 11, color: 'var(--text-muted)' }}>
              {health.battery.plugged ? 'Charging' : health.battery.secs_left > 0 ? `${Math.floor(health.battery.secs_left / 60)}m left` : 'On battery'}
            </div>
          </div>
        )}
      </div>

      {/* Gauges + Info row */}
      <div className="panels-grid">
        <div className="card">
          <div className="card-header">
            <span className="card-title">Core Utilization</span>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, justifyContent: 'center', padding: '8px 0' }}>
            <CircularGauge value={health.cpu.usage_percent} label="CPU" color="var(--accent)" size={110} />
            <CircularGauge value={health.memory.percent} label="RAM" color="var(--accent-secondary)" size={110} />
            <CircularGauge value={health.disk.percent} label="DISK" color="var(--warning)" size={110} />
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <span className="card-title">System Information</span>
          </div>
          {sysInfo ? (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px 20px', fontSize: 12 }}>
              {([
                ['OS', sysInfo.os],
                ['Kernel', sysInfo.kernel],
                ['Host', sysInfo.hostname],
                ['User', sysInfo.user],
                ['Arch', sysInfo.architecture],
                ['Desktop', sysInfo.desktop_env],
                ['Packages', String(sysInfo.packages_installed)],
                ['Uptime', formatUptime(health.uptime_seconds)],
              ] as [string, string][]).map(([label, value]) => (
                <div key={label}>
                  <div style={{ color: 'var(--text-muted)', fontSize: 10, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 3 }}>{label}</div>
                  <div style={{ color: 'var(--text-primary)', fontFamily: "'JetBrains Mono', monospace", fontSize: 12, wordBreak: 'break-word' }}>{value}</div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: 'var(--text-muted)', fontSize: 12 }}>Loading system info...</div>
          )}
        </div>
      </div>

      {/* CPU Per-Core + Quick Actions */}
      <div className="panels-grid">
        {health.cpu.per_core.length > 0 && (
          <div className="card">
            <div className="card-header">
              <span className="card-title">Per-Core Load</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {health.cpu.per_core.map((coreUsage, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: "'JetBrains Mono', monospace", minWidth: 32 }}>
                    C{i}
                  </span>
                  <div className="progress-track" style={{ flex: 1, marginTop: 0 }}>
                    <div className={`progress-fill ${getProgressClass(coreUsage)}`} style={{ width: `${coreUsage}%` }} />
                  </div>
                  <span style={{ fontSize: 11, color: 'var(--text-secondary)', fontFamily: "'JetBrains Mono', monospace", minWidth: 36, textAlign: 'right' }}>
                    {coreUsage.toFixed(0)}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="card">
          <div className="card-header">
            <span className="card-title">Quick Actions</span>
          </div>
          <div className="quick-actions">
            <button className="quick-action-btn" onClick={() => handlePowerAction('lock')}>
              <span className="qa-icon">🔒</span>
              Lock
            </button>
            <button className="quick-action-btn" onClick={() => handlePowerAction('suspend')}>
              <span className="qa-icon">💤</span>
              Sleep
            </button>
            <button className="quick-action-btn danger" onClick={() => handlePowerAction('reboot')}>
              <span className="qa-icon">🔄</span>
              Reboot
            </button>
            <button className="quick-action-btn danger" onClick={() => handlePowerAction('shutdown')}>
              <span className="qa-icon">⏻</span>
              Shutdown
            </button>
            <button className="quick-action-btn" onClick={() => api.screenshot()}>
              <span className="qa-icon">📸</span>
              Screenshot
            </button>
          </div>
        </div>
      </div>

      {/* Temperatures */}
      {Object.keys(health.temperatures).length > 0 && (
        <div className="card" style={{ marginBottom: 24 }}>
          <div className="card-header">
            <span className="card-title">Thermal Sensors</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12 }}>
            {Object.entries(health.temperatures).map(([name, entries]) =>
              entries.map((entry, i) => (
                <div key={`${name}-${i}`} style={{ padding: '10px 14px', borderRadius: 'var(--radius-sm)', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border)' }}>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 }}>{entry.label}</div>
                  <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 18, fontWeight: 700, color: entry.current > (entry.high || 90) ? 'var(--danger)' : 'var(--text-primary)' }}>
                    {entry.current.toFixed(1)}°C
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
