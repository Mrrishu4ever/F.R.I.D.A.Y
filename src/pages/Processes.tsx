import { useState, useEffect, useCallback } from 'react';
import type { ProcessInfo } from '../types';
import { api } from '../api';

export default function Processes() {
  const [processes, setProcesses] = useState<ProcessInfo[]>([]);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'cpu_percent' | 'memory_percent' | 'pid' | 'name'>('cpu_percent');
  const [sortAsc, setSortAsc] = useState(false);
  const [total, setTotal] = useState(0);

  const fetchProcesses = useCallback(async () => {
    try { const data = await api.getProcesses(); setProcesses(data.processes); setTotal(data.total); } catch {}
  }, []);

  useEffect(() => { fetchProcesses(); const id = setInterval(fetchProcesses, 4000); return () => clearInterval(id); }, [fetchProcesses]);

  const handleSort = (col: typeof sortBy) => { if (sortBy === col) setSortAsc(!sortAsc); else { setSortBy(col); setSortAsc(false); } };

  const handleKill = async (pid: number, name: string) => {
    if (confirm(`Kill process "${name}" (PID: ${pid})?`)) {
      try { await api.killProcess(pid); fetchProcesses(); } catch (e) { alert(`Failed: ${e}`); }
    }
  };

  const filtered = processes
    .filter(p => p.name.toLowerCase().includes(search.toLowerCase()) || String(p.pid).includes(search))
    .sort((a, b) => {
      const aVal = a[sortBy], bVal = b[sortBy];
      if (typeof aVal === 'string') return sortAsc ? (aVal as string).localeCompare(bVal as string) : (bVal as string).localeCompare(aVal as string);
      return sortAsc ? (aVal as number) - (bVal as number) : (bVal as number) - (aVal as number);
    }).slice(0, 100);

  const arrow = (col: string) => sortBy === col ? (sortAsc ? ' ↑' : ' ↓') : '';

  return (
    <div className="slide-up">
      <div className="process-controls">
        <input className="search-input" placeholder="Search processes..." value={search} onChange={e => setSearch(e.target.value)} />
        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{total} total • showing {filtered.length}</span>
        <button className="btn btn-accent" onClick={fetchProcesses}>↻ Refresh</button>
      </div>
      <div className="process-table-wrap">
        <table className="process-table">
          <thead>
            <tr>
              <th onClick={() => handleSort('pid')}>PID{arrow('pid')}</th>
              <th onClick={() => handleSort('name')}>Name{arrow('name')}</th>
              <th onClick={() => handleSort('cpu_percent')}>CPU %{arrow('cpu_percent')}</th>
              <th onClick={() => handleSort('memory_percent')}>MEM %{arrow('memory_percent')}</th>
              <th>Status</th>
              <th>User</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(p => (
              <tr key={p.pid}>
                <td className="pid-col">{p.pid}</td>
                <td className="name-col">{p.name}</td>
                <td style={{ color: p.cpu_percent > 50 ? 'var(--danger)' : p.cpu_percent > 20 ? 'var(--warning)' : 'var(--text-secondary)' }}>{p.cpu_percent.toFixed(1)}</td>
                <td style={{ color: p.memory_percent > 10 ? 'var(--warning)' : 'var(--text-secondary)' }}>{p.memory_percent.toFixed(1)}</td>
                <td><span style={{ color: p.status === 'running' ? 'var(--success)' : p.status === 'sleeping' ? 'var(--text-muted)' : 'var(--warning)', fontSize: 11 }}>{p.status}</span></td>
                <td style={{ color: 'var(--text-muted)' }}>{p.username}</td>
                <td><button className="kill-btn" onClick={() => handleKill(p.pid, p.name)}>KILL</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
