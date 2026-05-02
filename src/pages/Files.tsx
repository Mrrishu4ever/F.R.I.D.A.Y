import React, { useState, useEffect, useCallback } from 'react';
import type { FileItem } from '../types';
import { api } from '../api';

function formatSize(bytes: number): string {
  if (bytes === 0) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1073741824) return `${(bytes / 1048576).toFixed(1)} MB`;
  return `${(bytes / 1073741824).toFixed(2)} GB`;
}

function getFileIcon(item: FileItem): string {
  if (item.is_dir) return '📁';
  const ext = item.name.split('.').pop()?.toLowerCase() || '';
  const m: Record<string, string> = { py:'🐍', js:'📜', ts:'📘', jsx:'⚛️', tsx:'⚛️', html:'🌐', css:'🎨', json:'📋', md:'📝', jpg:'🖼️', png:'🖼️', gif:'🖼️', svg:'🖼️', mp4:'🎬', mp3:'🎵', pdf:'📕', zip:'📦', sh:'⚙️', txt:'📝', rs:'🦀', go:'🐹', java:'☕' };
  return m[ext] || '📄';
}

export default function Files() {
  const [items, setItems] = useState<FileItem[]>([]);
  const [currentPath, setCurrentPath] = useState('~');
  const [parentPath, setParentPath] = useState('');
  const [showHidden, setShowHidden] = useState(false);
  const [loading, setLoading] = useState(false);

  const loadDir = useCallback(async (path: string) => {
    setLoading(true);
    try { const data = await api.getFiles(path); setItems(data.items); setCurrentPath(data.path); setParentPath(data.parent); } catch (e) { console.error(e); }
    setLoading(false);
  }, []);

  useEffect(() => { loadDir('~'); }, [loadDir]);

  const handleClick = (item: FileItem) => { if (item.is_dir) loadDir(item.path); else api.openFile(item.path).catch(console.error); };

  const displayItems = showHidden ? items : items.filter(i => !i.hidden);
  const pathParts = currentPath.split('/').filter(Boolean);

  return (
    <div className="slide-up">
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
        <button className="btn" onClick={() => loadDir(parentPath)} disabled={currentPath === '/'}>← Back</button>
        <button className="btn" onClick={() => loadDir('~')}>🏠 Home</button>
        <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-secondary)', cursor: 'pointer', marginLeft: 'auto' }}>
          <input type="checkbox" checked={showHidden} onChange={() => setShowHidden(!showHidden)} /> Show hidden
        </label>
      </div>
      <div className="file-breadcrumb">
        <span className="breadcrumb-segment" onClick={() => loadDir('/')}>/</span>
        {pathParts.map((part, i) => (
          <React.Fragment key={i}>
            <span style={{ color: 'var(--text-muted)' }}>/</span>
            <span className="breadcrumb-segment" onClick={() => loadDir('/' + pathParts.slice(0, i + 1).join('/'))}>{part}</span>
          </React.Fragment>
        ))}
      </div>
      {loading ? <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>Loading...</div> : (
        <div className="file-grid">
          {displayItems.map(item => (
            <div key={item.path} className="file-item" onClick={() => handleClick(item)} title={item.path}>
              <span className="file-icon">{getFileIcon(item)}</span>
              <span className="file-name">{item.name}</span>
              {!item.is_dir && <span className="file-size">{formatSize(item.size)}</span>}
            </div>
          ))}
          {displayItems.length === 0 && <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>Empty directory</div>}
        </div>
      )}
    </div>
  );
}
