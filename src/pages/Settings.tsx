import React, { useState, useEffect } from 'react';
import { api } from '../api';

export default function Settings() {
  const [brightness, setBrightness] = useState(50);
  const [volume, setVolume] = useState(50);
  const [brightnessAvailable, setBrightnessAvailable] = useState(true);
  const [volumeAvailable, setVolumeAvailable] = useState(true);

  useEffect(() => {
    api.getBrightness().then(d => {
      if (d.brightness >= 0) setBrightness(d.brightness);
      else setBrightnessAvailable(false);
    }).catch(() => setBrightnessAvailable(false));

    api.getVolume().then(d => {
      if (d.volume >= 0) setVolume(d.volume);
      else setVolumeAvailable(false);
    }).catch(() => setVolumeAvailable(false));
  }, []);

  const handleBrightness = (val: number) => {
    setBrightness(val);
    api.setBrightness(val).catch(console.error);
  };

  const handleVolume = (val: number) => {
    setVolume(val);
    api.setVolume(val).catch(console.error);
  };

  const handlePower = async (action: 'shutdown' | 'reboot' | 'suspend' | 'lock') => {
    const labels: Record<string, string> = { shutdown: 'SHUTDOWN', reboot: 'REBOOT', suspend: 'SUSPEND', lock: 'LOCK' };
    if (action === 'lock') { await api.lock(); return; }
    if (confirm(`Confirm ${labels[action]}?`)) {
      await api[action]();
    }
  };

  const launchApp = async (cmd: string) => {
    try { await api.launchApp(cmd); } catch (e) { console.error(e); }
  };

  return (
    <div className="slide-up">
      {/* Display Controls */}
      <div className="panels-grid" style={{ marginBottom: 24 }}>
        <div className="card">
          <div className="card-header">
            <span className="card-title">🔆 Brightness</span>
          </div>
          {brightnessAvailable ? (
            <div className="slider-control">
              <input type="range" min="1" max="100" value={brightness} onChange={e => handleBrightness(Number(e.target.value))} />
              <span className="slider-value">{brightness}%</span>
            </div>
          ) : (
            <div style={{ color: 'var(--text-muted)', fontSize: 12 }}>brightnessctl not available. Install with: sudo dnf install brightnessctl</div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <span className="card-title">🔊 Volume</span>
          </div>
          {volumeAvailable ? (
            <div className="slider-control">
              <input type="range" min="0" max="100" value={volume} onChange={e => handleVolume(Number(e.target.value))} />
              <span className="slider-value">{volume}%</span>
            </div>
          ) : (
            <div style={{ color: 'var(--text-muted)', fontSize: 12 }}>PulseAudio/PipeWire not available</div>
          )}
        </div>
      </div>

      {/* Power Controls */}
      <div className="card" style={{ marginBottom: 24 }}>
        <div className="card-header">
          <span className="card-title">⚡ Power Management</span>
        </div>
        <div className="quick-actions">
          <button className="quick-action-btn" onClick={() => handlePower('lock')}>
            <span className="qa-icon">🔒</span>Lock Screen
          </button>
          <button className="quick-action-btn" onClick={() => handlePower('suspend')}>
            <span className="qa-icon">💤</span>Suspend
          </button>
          <button className="quick-action-btn danger" onClick={() => handlePower('reboot')}>
            <span className="qa-icon">🔄</span>Reboot
          </button>
          <button className="quick-action-btn danger" onClick={() => handlePower('shutdown')}>
            <span className="qa-icon">⏻</span>Shutdown
          </button>
        </div>
      </div>

      {/* Quick Launch */}
      <div className="card" style={{ marginBottom: 24 }}>
        <div className="card-header">
          <span className="card-title">🚀 Quick Launch</span>
        </div>
        <div className="quick-actions">
          {[
            { label: 'Files', cmd: 'nautilus', icon: '📁' },
            { label: 'Browser', cmd: 'firefox', icon: '🌐' },
            { label: 'Terminal', cmd: 'gnome-terminal', icon: '💻' },
            { label: 'Settings', cmd: 'gnome-control-center', icon: '⚙️' },
            { label: 'Text Editor', cmd: 'gedit', icon: '📝' },
            { label: 'VS Code', cmd: 'code', icon: '💎' },
            { label: 'Monitor', cmd: 'gnome-system-monitor', icon: '📊' },
            { label: 'Screenshot', cmd: 'gnome-screenshot --interactive', icon: '📸' },
          ].map(app => (
            <button key={app.cmd} className="quick-action-btn" onClick={() => launchApp(app.cmd)}>
              <span className="qa-icon">{app.icon}</span>{app.label}
            </button>
          ))}
        </div>
      </div>

      {/* Utility Actions */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">🛠 System Utilities</span>
        </div>
        <div className="quick-actions">
          {[
            { label: 'Update System', cmd: 'pkexec dnf upgrade -y', icon: '📦' },
            { label: 'Clean Cache', cmd: 'pkexec dnf clean all', icon: '🧹' },
            { label: 'Flush DNS', cmd: 'sudo systemd-resolve --flush-caches', icon: '🔄' },
            { label: 'Kill All Chrome', cmd: 'pkill -f chrome', icon: '🔫' },
          ].map(action => (
            <button key={action.cmd} className="quick-action-btn danger" onClick={() => {
              if (confirm(`Run: ${action.cmd}?`)) launchApp(action.cmd);
            }}>
              <span className="qa-icon">{action.icon}</span>{action.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
