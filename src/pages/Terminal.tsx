import React, { useState, useRef, useEffect } from 'react';
import type { TerminalMessage } from '../types';

export default function Terminal() {
  const [messages, setMessages] = useState<TerminalMessage[]>([
    { id: 1, type: 'system', content: 'F.R.I.D.A.Y. Terminal v2.0 — Type commands below.', timestamp: Date.now() },
  ]);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState(-1);
  const outputRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const ws = new WebSocket(`${protocol}//${window.location.host}/ws/terminal`);
    ws.onopen = () => addMsg('system', 'Terminal WebSocket connected.');
    ws.onmessage = (e) => { try { const data = JSON.parse(e.data); if (data.stdout) addMsg('output', data.stdout); if (data.stderr) addMsg('error', data.stderr); } catch { addMsg('output', e.data); } };
    ws.onclose = () => addMsg('system', 'Terminal disconnected.');
    wsRef.current = ws;
    return () => ws.close();
  }, []);

  useEffect(() => { if (outputRef.current) outputRef.current.scrollTop = outputRef.current.scrollHeight; }, [messages]);

  const addMsg = (type: TerminalMessage['type'], content: string) => {
    setMessages(prev => [...prev, { id: Date.now() + Math.random(), type, content, timestamp: Date.now() }]);
  };

  const handleSubmit = () => {
    const cmd = input.trim();
    if (!cmd) return;
    addMsg('input', `$ ${cmd}`);
    setHistory(prev => [cmd, ...prev].slice(0, 50));
    setHistoryIdx(-1);
    setInput('');
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ command: cmd }));
    } else { addMsg('error', 'Not connected to terminal backend.'); }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') { handleSubmit(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); if (historyIdx < history.length - 1) { const i = historyIdx + 1; setHistoryIdx(i); setInput(history[i]); } }
    else if (e.key === 'ArrowDown') { e.preventDefault(); if (historyIdx > 0) { const i = historyIdx - 1; setHistoryIdx(i); setInput(history[i]); } else { setHistoryIdx(-1); setInput(''); } }
  };

  return (
    <div className="slide-up">
      <div className="terminal-container" onClick={() => inputRef.current?.focus()}>
        <div className="terminal-header">
          <div className="terminal-dots"><span /><span /><span /></div>
          <span style={{ marginLeft: 12 }}>friday@fedora — bash</span>
        </div>
        <div className="terminal-output" ref={outputRef}>
          {messages.map(msg => (
            <div key={msg.id} className={`term-line ${msg.type}-line`}>
              {msg.type === 'input' && <span className="term-prompt">❯</span>}
              {msg.content}
            </div>
          ))}
        </div>
        <div className="terminal-input-row">
          <span className="prompt-symbol">❯</span>
          <input ref={inputRef} className="terminal-input" value={input} onChange={e => setInput(e.target.value)} onKeyDown={handleKeyDown} placeholder="Enter command..." autoFocus spellCheck={false} />
        </div>
      </div>
    </div>
  );
}
