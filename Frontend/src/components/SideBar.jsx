import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Folder, Star, Zap, Bot, MessageSquare } from 'lucide-react';
import { setActiveTab } from '../redux/projectSlice';
import Explorer from './Explorer';

const SideBar = ({
  isProjectView = false,
  activeTab: projectActiveTab = 'explorer',
  treeData,
  projectName,
  activeFileId,
  onSelectFile,
  onRefresh,
  onAddFile,
  onAddFolder,
  onDelete,
}) => {
  const dispatch = useDispatch();
  const dashboardActiveTab = useSelector((state) => state.projects.activeTab);

  if (isProjectView) {
    if (projectActiveTab !== 'explorer') return null;
    return (
      <aside className="w-64 bg-[#0e0f14] border-r border-white/[0.08] flex flex-col h-full select-none shrink-0 overflow-hidden">
        <Explorer
          treeData={treeData}
          projectName={projectName}
          activeFileId={activeFileId}
          onSelectFile={onSelectFile}
          onRefresh={onRefresh}
          onAddFile={onAddFile}
          onAddFolder={onAddFolder}
          onDelete={onDelete}
        />
      </aside>
    );
  }

  return (
    <aside className="w-64 bg-[#0e0f14] border-r border-white/[0.08] flex flex-col justify-between p-4 min-h-[calc(100vh-4rem)] select-none shrink-0">
      {/* Navigation Links */}
      <div className="flex flex-col gap-2">
        {/* Projects Tab */}
        <button
          onClick={() => dispatch(setActiveTab('projects'))}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium transition-all cursor-pointer ${
            dashboardActiveTab === 'projects'
              ? 'bg-[#1c1d24] text-white border border-white/[0.06] shadow-sm'
              : 'text-zinc-400 hover:text-white hover:bg-white/[0.04]'
          }`}
        >
          <Folder className={`w-4 h-4 ${dashboardActiveTab === 'projects' ? 'text-white' : 'text-zinc-400'}`} />
          <span>Projects</span>
        </button>

        {/* Starred Tab */}
        <button
          onClick={() => dispatch(setActiveTab('starred'))}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium transition-all cursor-pointer ${
            dashboardActiveTab === 'starred'
              ? 'bg-[#1c1d24] text-white border border-white/[0.06] shadow-sm'
              : 'text-zinc-400 hover:text-white hover:bg-white/[0.04]'
          }`}
        >
          <Star className={`w-4 h-4 ${dashboardActiveTab === 'starred' ? 'text-amber-400 fill-amber-400' : 'text-zinc-400'}`} />
          <span>Starred</span>
        </button>
      </div>

      {/* Upgrade Plan Card at Bottom */}
      <div className="bg-[#14151a] border border-white/[0.08] rounded-2xl p-4 flex flex-col gap-2 shadow-lg mt-auto">
        <h4 className="text-white text-sm font-semibold tracking-tight">Upgrade Plan</h4>
        <p className="text-xs text-zinc-400 leading-relaxed">
          Upgrade to Pro for more credits
        </p>

        <button
          onClick={() => alert('Pro upgrade feature clicked!')}
          className="mt-2 w-full bg-white hover:bg-zinc-100 active:scale-[0.98] text-[#0e0f14] font-semibold text-xs py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm"
        >
          <Zap className="w-3.5 h-3.5 fill-[#0e0f14] text-[#0e0f14]" />
          <span>Upgrade Now</span>
        </button>
      </div>
    </aside>
  );
};

export default SideBar;
