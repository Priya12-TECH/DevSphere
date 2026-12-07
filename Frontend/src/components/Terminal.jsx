import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Terminal as XTerm } from '@xterm/xterm';
import { FitAddon } from '@xterm/addon-fit';
import '@xterm/xterm/css/xterm.css';
import {
  Terminal as TerminalIcon,
  Trash2,
  RotateCw,
  X,
  Maximize2,
  Minimize2,
  AlertCircle,
  Wifi,
  WifiOff,
  Loader2,
} from 'lucide-react';
import { createTerminalSocket, getTerminalUrl } from '../features/terminal';

const Terminal = ({
  projectId,
  userId,
  projectName = 'Project',
  isOpen = true,
  onClose,
}) => {
  const terminalContainerRef = useRef(null);
  const xtermRef = useRef(null);
  const fitAddonRef = useRef(null);
  const socketRef = useRef(null);

  const [status, setStatus] = useState('connecting'); // 'connecting' | 'connected' | 'ready' | 'disconnected' | 'error'
  const [errorMessage, setErrorMessage] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);

  // Initialize terminal and socket
  const initTerminal = useCallback(() => {
    if (!terminalContainerRef.current) return;

    // Clean up any existing instances
    if (socketRef.current) {
      socketRef.current.disconnect();
      socketRef.current = null;
    }
    if (xtermRef.current) {
      xtermRef.current.dispose();
      xtermRef.current = null;
    }

    setStatus('connecting');
    setErrorMessage('');

    // 1. Create XTerm instance with IDE dark theme
    const term = new XTerm({
      cursorBlink: true,
      cursorStyle: 'bar',
      fontSize: 13,
      fontFamily: "'Fira Code', 'Cascadia Code', Consolas, 'Courier New', monospace",
      lineHeight: 1.25,
      theme: {
        background: '#090a0d',
        foreground: '#e4e4e7',
        cursor: '#38bdf8',
        cursorAccent: '#090a0d',
        selectionBackground: 'rgba(59, 130, 246, 0.35)',
        black: '#18181b',
        red: '#f87171',
        green: '#4ade80',
        yellow: '#facc15',
        blue: '#60a5fa',
        magenta: '#c084fc',
        cyan: '#38bdf8',
        white: '#f4f4f5',
        brightBlack: '#52525b',
        brightRed: '#ef4444',
        brightGreen: '#22c55e',
        brightYellow: '#eab308',
        brightBlue: '#3b82f6',
        brightMagenta: '#a855f7',
        brightCyan: '#06b6d4',
        brightWhite: '#ffffff',
      },
      convertEol: true,
      allowTransparency: true,
      scrollback: 2500,
    });

    const fitAddon = new FitAddon();
    term.loadAddon(fitAddon);

    // Mount to DOM
    terminalContainerRef.current.innerHTML = '';
    term.open(terminalContainerRef.current);
    fitAddon.fit();

    xtermRef.current = term;
    fitAddonRef.current = fitAddon;

    term.writeln(`\x1b[1;36m┌──────────────────────────────────────────────────────────────┐\x1b[0m`);
    term.writeln(`\x1b[1;36m│\x1b[0m  \x1b[1;32m● VertexAI Cloud Terminal\x1b[0m - Project: \x1b[1;33m${projectName}\x1b[0m`);
    term.writeln(`\x1b[1;36m│\x1b[0m  Connecting to backend terminal service...`);
    term.writeln(`\x1b[1;36m└──────────────────────────────────────────────────────────────┘\x1b[0m\r\n`);

    // 2. Connect Socket.IO to backend terminal service
    const socket = createTerminalSocket();
    socketRef.current = socket;

    socket.connect();

    socket.on('connect', () => {
      setStatus('connected');
      setErrorMessage('');
      term.writeln('\x1b[32m✔ Connected to terminal service. Initializing shell session...\x1b[0m\r\n');

      // Initialize terminal session on the backend
      socket.emit('terminal:init', {
        projectId: String(projectId || 'default'),
        userId: String(userId || 'anonymous'),
        cols: term.cols || 80,
        rows: term.rows || 24,
      });
    });

    socket.on('terminal:ready', ({ cols, rows, cwd }) => {
      setStatus('ready');
      term.writeln(`\x1b[90mSession established at: ${cwd || 'workspace'}\x1b[0m\r\n`);
      try {
        fitAddon.fit();
        socket.emit('terminal:resize', {
          cols: term.cols,
          rows: term.rows,
        });
      } catch (e) {}
    });

    socket.on('terminal:data', (data) => {
      term.write(data);
    });

    socket.on('terminal:error', (err) => {
      const msg = err?.message || 'Terminal error occurred';
      setErrorMessage(msg);
      term.writeln(`\r\n\x1b[1;31m✖ Terminal Error: ${msg}\x1b[0m\r\n`);
    });

    socket.on('connect_error', (err) => {
      setStatus('error');
      const backendUrl = getTerminalUrl();
      const msg = `Unable to connect to terminal service at ${backendUrl}`;
      setErrorMessage(msg);
      term.writeln(`\r\n\x1b[1;31m✖ Connection failed: ${err.message}\x1b[0m`);
      term.writeln(`\x1b[33mEnsure terminal service is running on ${backendUrl}\x1b[0m`);
      term.writeln(`\x1b[90mCommand: cd Backend/services/terminal && npm run dev\x1b[0m\r\n`);
    });

    socket.on('disconnect', (reason) => {
      setStatus('disconnected');
      term.writeln(`\r\n\x1b[33m! Terminal disconnected (${reason}). Click Reconnect to restart session.\x1b[0m\r\n`);
    });

    // 3. User typing in xterm -> send to backend PTY
    term.onData((data) => {
      if (socket.connected) {
        socket.emit('terminal:write', data);
      }
    });

    // 4. Handle resize via ResizeObserver
    const resizeObserver = new ResizeObserver(() => {
      try {
        if (fitAddonRef.current && xtermRef.current) {
          fitAddonRef.current.fit();
          if (socketRef.current?.connected) {
            socketRef.current.emit('terminal:resize', {
              cols: xtermRef.current.cols,
              rows: xtermRef.current.rows,
            });
          }
        }
      } catch (e) {}
    });

    if (terminalContainerRef.current) {
      resizeObserver.observe(terminalContainerRef.current);
    }

    return () => {
      resizeObserver.disconnect();
      socket.disconnect();
      term.dispose();
    };
  }, [projectId, userId, projectName]);

  useEffect(() => {
    if (isOpen) {
      // Small timeout to ensure DOM container has rendered its dimensions
      const timer = setTimeout(() => {
        initTerminal();
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [isOpen, initTerminal]);

  // Handle manual clear
  const handleClear = () => {
    if (xtermRef.current) {
      xtermRef.current.clear();
      xtermRef.current.focus();
    }
  };

  // Handle reconnect
  const handleReconnect = () => {
    initTerminal();
  };

  if (!isOpen) return null;

  return (
    <div
      className={`bg-[#090a0d] border-t border-white/[0.08] flex flex-col shrink-0 font-mono text-xs z-10 transition-all duration-200 select-text ${
        isExpanded ? 'h-96' : 'h-52 sm:h-60'
      }`}
    >
      {/* Terminal Title Bar */}
      <div className="h-8 bg-[#0d0e13] border-b border-white/[0.06] px-3 flex items-center justify-between text-zinc-400 select-none shrink-0">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-zinc-200">
            <TerminalIcon className="w-3.5 h-3.5 text-blue-400" />
            <span className="text-[11px] font-semibold tracking-wider text-zinc-200">TERMINAL</span>
          </div>

          {/* Status Indicator Badge */}
          <div className="flex items-center gap-1.5 text-[11px] px-2 py-0.5 rounded-full bg-white/[0.04] border border-white/[0.06]">
            {status === 'ready' || status === 'connected' ? (
              <>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-emerald-400 font-medium text-[10px]">Connected</span>
              </>
            ) : status === 'connecting' ? (
              <>
                <Loader2 className="w-2.5 h-2.5 animate-spin text-amber-400" />
                <span className="text-amber-400 font-medium text-[10px]">Connecting...</span>
              </>
            ) : (
              <>
                <span className="w-2 h-2 rounded-full bg-red-500" />
                <span className="text-red-400 font-medium text-[10px]">Disconnected</span>
              </>
            )}
          </div>
        </div>

        {/* Toolbar Controls */}
        <div className="flex items-center gap-1">
          {/* Reconnect Button */}
          <button
            onClick={handleReconnect}
            className="flex items-center gap-1 px-2 py-1 rounded text-zinc-400 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer text-[11px]"
            title="Reconnect / Restart Terminal Session"
          >
            <RotateCw className="w-3 h-3" />
            <span className="hidden sm:inline">Restart</span>
          </button>

          {/* Clear Button */}
          <button
            onClick={handleClear}
            className="p-1 rounded text-zinc-400 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
            title="Clear Terminal Output"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>

          {/* Expand / Minimize Toggle */}
          <button
            onClick={() => {
              setIsExpanded((prev) => !prev);
              setTimeout(() => {
                if (fitAddonRef.current && xtermRef.current) {
                  fitAddonRef.current.fit();
                }
              }, 220);
            }}
            className="p-1 rounded text-zinc-400 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
            title={isExpanded ? 'Minimize Terminal' : 'Maximize Terminal'}
          >
            {isExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>

          {/* Close Button */}
          {onClose && (
            <button
              onClick={onClose}
              className="p-1 rounded text-zinc-400 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
              title="Close Terminal"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Disconnect Warning Banner (if offline) */}
      {(status === 'error' || status === 'disconnected') && (
        <div className="bg-red-500/10 border-b border-red-500/20 px-3 py-1.5 flex items-center justify-between text-[11px] text-red-300 shrink-0">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-3.5 h-3.5 text-red-400 shrink-0" />
            <span>
              Terminal backend unreachable ({getTerminalUrl()}). Make sure the terminal service is running.
            </span>
          </div>
          <button
            onClick={handleReconnect}
            className="px-2 py-0.5 rounded bg-red-600/30 hover:bg-red-600/50 text-red-200 border border-red-500/30 font-medium transition-colors cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* Terminal Viewport */}
      <div
        ref={terminalContainerRef}
        className="flex-1 w-full h-full p-2 overflow-hidden cursor-text"
        onClick={() => {
          if (xtermRef.current) xtermRef.current.focus();
        }}
      />
    </div>
  );
};

export default Terminal;

