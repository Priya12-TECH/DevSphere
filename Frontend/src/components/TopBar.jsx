import React from 'react';
import { Folder, Code2, ArrowLeft, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const TopBar = ({ projectName = 'food delivery website', isPreviewMode = false, onTogglePreview }) => {
  const navigate = useNavigate();

  return (
    <header className="h-12 bg-[#0a0b0e] border-b border-white/[0.08] px-4 flex items-center justify-between select-none text-white z-20">
      {/* Left Section: Logo & Folder Name */}
      <div className="flex items-center gap-3">
        {/* Back Button / Brand Logo */}
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 hover:opacity-80 transition-opacity cursor-pointer group"
          title="Back to Dashboard"
        >
          <div className="w-7 h-7 bg-gradient-to-tr from-indigo-600 to-purple-600 rounded-lg flex items-center justify-center shadow-md shadow-indigo-500/20">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <span className="font-semibold text-sm tracking-tight text-white group-hover:text-zinc-200">
            VertexAI
          </span>
        </button>

        {/* Separator / Breadcrumb Divider */}
        <span className="text-zinc-600 text-sm">/</span>

        {/* Folder Icon + Project Name */}
        <div className="flex items-center gap-2 text-xs font-medium bg-white/[0.04] px-2.5 py-1 rounded-md border border-white/[0.06] text-zinc-200">
          <Folder className="w-3.5 h-3.5 text-blue-400 fill-blue-400/20" />
          <span className="truncate max-w-[200px] sm:max-w-[300px]">{projectName}</span>
        </div>
      </div>

      {/* Right Section: Code / Preview Toggle */}
      <div className="flex items-center gap-2">
        <button
          onClick={onTogglePreview}
          title={isPreviewMode ? 'View Code' : 'View Preview'}
          className={`p-1.5 rounded-lg border transition-all flex items-center justify-center cursor-pointer ${
            isPreviewMode
              ? 'bg-blue-600/20 border-blue-500/40 text-blue-400'
              : 'bg-white/[0.05] border-white/[0.08] hover:bg-white/[0.1] text-zinc-300 hover:text-white'
          }`}
        >
          <Code2 className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};

export default TopBar;
