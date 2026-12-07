import React, { useState } from 'react';
import { RotateCw, FolderPlus, FilePlus, Check, X, File, Folder as FolderIcon } from 'lucide-react';
import Folder from './Folder';

const Explorer = ({
  treeData = null,
  projectName = 'Project',
  activeFileId,
  onSelectFile,
  onRefresh,
  onAddFile,
  onAddFolder,
  onDelete,
}) => {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [selectedFolder, setSelectedFolder] = useState(null);
  const [creatingType, setCreatingType] = useState(null); // 'file' | 'folder' | null
  const [creatingName, setCreatingName] = useState('');
  const [creatingTarget, setCreatingTarget] = useState(null); // folder node or null (root)

  // Normalize treeData into an array of root-level items (no fake fallback!)
  const items = Array.isArray(treeData)
    ? treeData
    : treeData && typeof treeData === 'object' && (treeData._id || treeData.name)
    ? [treeData]
    : [];

  const handleRefreshClick = async () => {
    setIsRefreshing(true);
    if (onRefresh) {
      await onRefresh();
    }
    setTimeout(() => setIsRefreshing(false), 600);
  };

  const handleStartCreate = (type) => {
    // If a folder is currently selected, create inside it; otherwise create at root (outside any folder)
    setCreatingType(type);
    setCreatingTarget(selectedFolder || null);
    setCreatingName('');
  };

  const handleConfirmCreate = (e) => {
    e?.preventDefault();
    const trimmed = creatingName.trim();
    if (!trimmed) {
      setCreatingType(null);
      setCreatingName('');
      return;
    }

    if (creatingType === 'file') {
      onAddFile && onAddFile(creatingTarget, trimmed);
    } else if (creatingType === 'folder') {
      onAddFolder && onAddFolder(creatingTarget, trimmed);
    }

    setCreatingType(null);
    setCreatingName('');
  };

  const handleCancelCreate = () => {
    setCreatingType(null);
    setCreatingName('');
  };

  const handleSelectFolder = (folder) => {
    // If clicking already selected folder, keep it or toggle
    setSelectedFolder((prev) =>
      prev && (prev._id || prev.id || prev.name) === (folder._id || folder.id || folder.name)
        ? folder
        : folder
    );
  };

  const handleContainerClick = (e) => {
    // Clicking on background container (not on a folder row or button) deselects the folder
    if (e.target === e.currentTarget) {
      setSelectedFolder(null);
    }
  };

  return (
    <div className="w-full h-full flex flex-col bg-[#0e0f14] text-white select-none">
      {/* Explorer Header */}
      <div className="h-9 px-3.5 flex items-center justify-between border-b border-white/[0.06] bg-[#0c0d12]">
        <div className="flex items-center gap-2 overflow-hidden">
          <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider font-mono">
            EXPLORER
          </span>
          {selectedFolder && (
            <span
              onClick={() => setSelectedFolder(null)}
              className="text-[10px] bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-1.5 py-0.5 rounded flex items-center gap-1 cursor-pointer hover:bg-indigo-500/30 transition-colors truncate max-w-[110px]"
              title={`Target: inside "${selectedFolder.name}". Click to switch target back to Root`}
            >
              <span className="truncate">/{selectedFolder.name}</span>
              <X className="w-2.5 h-2.5 shrink-0 opacity-70 hover:opacity-100" />
            </span>
          )}
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          {onAddFile && (
            <button
              onClick={() => handleStartCreate('file')}
              title={
                selectedFolder
                  ? `New File inside "${selectedFolder.name}"`
                  : 'New File at Root (outside any folder)'
              }
              className="text-zinc-400 hover:text-white transition-colors cursor-pointer p-1 rounded hover:bg-white/[0.06]"
            >
              <FilePlus className="w-3.5 h-3.5" />
            </button>
          )}
          {onAddFolder && (
            <button
              onClick={() => handleStartCreate('folder')}
              title={
                selectedFolder
                  ? `New Subfolder inside "${selectedFolder.name}"`
                  : 'New Folder at Root (outside any folder)'
              }
              className="text-zinc-400 hover:text-white transition-colors cursor-pointer p-1 rounded hover:bg-white/[0.06]"
            >
              <FolderPlus className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            onClick={handleRefreshClick}
            title="Refresh Explorer"
            className="text-zinc-400 hover:text-white transition-colors cursor-pointer p-1 rounded hover:bg-white/[0.06]"
          >
            <RotateCw
              className={`w-3.5 h-3.5 transition-transform duration-500 ${
                isRefreshing ? 'rotate-180 text-indigo-400' : ''
              }`}
            />
          </button>
        </div>
      </div>

      {/* Explorer Tree Container */}
      <div
        onClick={handleContainerClick}
        className="flex-1 overflow-y-auto py-2 flex flex-col"
      >
        {/* Inline Input for New Item Creation (Root or Selected Folder) */}
        {creatingType && (
          <form
            onSubmit={handleConfirmCreate}
            className={`flex items-center gap-1.5 py-1 px-3 mb-1 bg-indigo-950/40 border-l-2 border-indigo-500 ${
              creatingTarget ? 'ml-3' : ''
            }`}
          >
            {creatingType === 'folder' ? (
              <FolderIcon className="w-3.5 h-3.5 text-blue-400 shrink-0" />
            ) : (
              <File className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
            )}
            <input
              autoFocus
              type="text"
              value={creatingName}
              onChange={(e) => setCreatingName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') handleCancelCreate();
              }}
              placeholder={
                creatingType === 'folder'
                  ? creatingTarget
                    ? `folder in ${creatingTarget.name}`
                    : 'folder name (at root)'
                  : creatingTarget
                  ? `file in ${creatingTarget.name}`
                  : 'file name (at root, e.g. index.js)'
              }
              className="flex-1 bg-[#10121a] text-white text-xs px-1.5 py-0.5 rounded border border-indigo-500/50 outline-none font-mono"
            />
            <button
              type="submit"
              className="p-0.5 text-emerald-400 hover:bg-emerald-400/20 rounded cursor-pointer"
              title="Create"
            >
              <Check className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={handleCancelCreate}
              className="p-0.5 text-zinc-400 hover:bg-white/10 rounded cursor-pointer"
              title="Cancel"
            >
              <X className="w-3 h-3" />
            </button>
          </form>
        )}

        {/* Tree Items List */}
        {items.length > 0 ? (
          items.map((item) => (
            <Folder
              key={item._id || item.id || item.name}
              item={item}
              depth={0}
              activeFileId={activeFileId}
              selectedFolderId={selectedFolder?._id || selectedFolder?.id || selectedFolder?.name}
              onSelectFolder={handleSelectFolder}
              onSelectFile={onSelectFile}
              onAddFile={onAddFile}
              onAddFolder={onAddFolder}
              onDelete={onDelete}
            />
          ))
        ) : (
          !creatingType && (
            <div
              onClick={handleContainerClick}
              className="flex-1 flex flex-col items-center justify-center p-6 text-center text-zinc-500 my-auto cursor-default"
            >
              <div className="w-10 h-10 rounded-xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center mb-2.5 text-zinc-600">
                <FolderPlus className="w-5 h-5" />
              </div>
              <p className="text-xs font-medium text-zinc-300">No files yet</p>
              <p className="text-[11px] text-zinc-500 mt-0.5 max-w-[160px] leading-relaxed">
                Start fresh by creating your first file or folder
              </p>
              <div className="flex items-center gap-2 mt-4">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedFolder(null);
                    handleStartCreate('file');
                  }}
                  className="text-xs px-2.5 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg cursor-pointer transition-colors shadow-sm"
                >
                  + File
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedFolder(null);
                    handleStartCreate('folder');
                  }}
                  className="text-xs px-2.5 py-1 bg-white/[0.08] hover:bg-white/[0.12] text-zinc-200 rounded-lg cursor-pointer transition-colors"
                >
                  + Folder
                </button>
              </div>
            </div>
          )
        )}

        {/* Clickable filler to deselect folder by clicking below items */}
        {items.length > 0 && (
          <div
            onClick={() => setSelectedFolder(null)}
            className="flex-1 min-h-[40px] cursor-default"
            title="Click here to deselect folder (create at root)"
          />
        )}
      </div>
    </div>
  );
};

export default Explorer;
