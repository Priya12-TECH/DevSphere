import React from 'react';
import { Files, Bot, Terminal, Settings } from 'lucide-react';

const ActivityBar = ({
  activeTab = 'explorer',
  setActiveTab,
  isExplorerOpen = true,
  onToggleExplorer,
  isTerminalOpen = true,
  onToggleTerminal,
  isChatOpen = true,
  onToggleChat,
}) => {
  return (
    <aside className="w-12 bg-[#090a0d] border-r border-white/[0.08] flex flex-col justify-between items-center py-3 select-none shrink-0 z-10">
      {/* Top Action Icons */}
      <div className="flex flex-col items-center gap-4 w-full">
        {/* Explorer Icon */}
        <button
          onClick={() => {
            if (onToggleExplorer) {
              onToggleExplorer();
            } else if (setActiveTab) {
              setActiveTab(activeTab === 'explorer' ? null : 'explorer');
            }
          }}
          title={isExplorerOpen ? 'Close Explorer' : 'Open Explorer'}
          className={`relative w-full py-2.5 flex justify-center items-center group transition-colors cursor-pointer ${
            isExplorerOpen ? 'text-white' : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          {isExplorerOpen && (
            <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] bg-blue-500 rounded-r" />
          )}
          <Files className="w-5 h-5 transition-transform group-active:scale-95" />
        </button>

        {/* AI Assistant / Chat Icon */}
        <button
          onClick={() => {
            if (onToggleChat) onToggleChat();
          }}
          title="VertexAI Chat"
          className={`relative w-full py-2.5 flex justify-center items-center group transition-colors cursor-pointer ${
            isChatOpen ? 'text-white' : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          {isChatOpen && (
            <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] bg-blue-500 rounded-r" />
          )}
          <Bot className="w-5 h-5 transition-transform group-active:scale-95 text-indigo-400" />
        </button>
      </div>

      {/* Bottom Action Icons */}
      <div className="flex flex-col items-center gap-4 w-full">
        {/* Terminal Icon */}
        <button
          onClick={() => {
            if (onToggleTerminal) onToggleTerminal();
            else if (setActiveTab) setActiveTab('terminal');
          }}
          title="Toggle Terminal"
          className={`relative w-full py-2.5 flex justify-center items-center group transition-colors cursor-pointer ${
            isTerminalOpen ? 'text-white' : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          {isTerminalOpen && (
            <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] bg-blue-500 rounded-r" />
          )}
          <Terminal className="w-5 h-5 transition-transform group-active:scale-95" />
        </button>

        {/* Settings Icon */}
        <button
          title="Settings"
          className="w-full py-2.5 flex justify-center items-center text-zinc-500 hover:text-zinc-300 transition-colors"
        >
          <Settings className="w-4 h-4" />
        </button>
      </div>
    </aside>
  );
};

export default ActivityBar;
