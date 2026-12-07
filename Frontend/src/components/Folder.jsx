import React, { useState } from 'react';
import {
  ChevronRight,
  ChevronDown,
  Folder as FolderIcon,
  FolderOpen,
  FileText,
  FileCode,
  File,
  Code,
  Plus,
  FolderPlus,
  Trash2,
  Check,
  X,
} from 'lucide-react';

export const getFileIcon = (fileName = '') => {
  const ext = fileName.split('.').pop()?.toLowerCase();
  switch (ext) {
    case 'js':
    case 'jsx':
    case 'ts':
    case 'tsx':
      return (
        <span className="w-3.5 h-3.5 bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 rounded-[3px] text-[8px] font-bold flex items-center justify-center shrink-0">
          JS
        </span>
      );
    case 'css':
    case 'scss':
      return (
        <span className="w-3.5 h-3.5 bg-purple-500/20 text-purple-400 border border-purple-500/30 rounded-[3px] text-[8px] font-bold flex items-center justify-center shrink-0">
          #
        </span>
      );
    case 'html':
      return (
        <span className="w-3.5 h-3.5 bg-orange-500/20 text-orange-400 border border-orange-500/30 rounded-[3px] text-[8px] font-bold flex items-center justify-center shrink-0">
          5
        </span>
      );
    case 'json':
      return (
        <span className="w-3.5 h-3.5 bg-amber-400/20 text-amber-300 border border-amber-400/30 rounded-[3px] text-[8px] font-bold flex items-center justify-center shrink-0">
          {'{}'}
        </span>
      );
    default:
      return <File className="w-3.5 h-3.5 text-zinc-400 shrink-0" />;
  }
};

const Folder = ({
  item,
  depth = 0,
  activeFileId,
  selectedFolderId,
  onSelectFolder,
  onSelectFile,
  onAddFile,
  onAddFolder,
  onDelete,
}) => {
  const [isOpen, setIsOpen] = useState(true); // Root and folders open by default
  const [creatingType, setCreatingType] = useState(null); // 'file' | 'folder' | null
  const [creatingName, setCreatingName] = useState('');

  const isFolder = item.type === 'folder' || Array.isArray(item.children);

  const handleToggle = (e) => {
    e.stopPropagation();
    if (isFolder) {
      setIsOpen((prev) => !prev);
      if (onSelectFolder) {
        onSelectFolder(item);
      }
    } else {
      onSelectFile && onSelectFile(item);
    }
  };

  const handleStartCreate = (e, type) => {
    e.stopPropagation();
    setIsOpen(true);
    setCreatingType(type);
    setCreatingName('');
    if (onSelectFolder) {
      onSelectFolder(item);
    }
  };

  const handleConfirmCreate = (e) => {
    e?.preventDefault();
    e?.stopPropagation();
    const trimmed = creatingName.trim();
    if (!trimmed) {
      setCreatingType(null);
      return;
    }

    if (creatingType === 'file') {
      onAddFile && onAddFile(item, trimmed);
    } else if (creatingType === 'folder') {
      onAddFolder && onAddFolder(item, trimmed);
    }

    setCreatingType(null);
    setCreatingName('');
  };

  const handleCancelCreate = (e) => {
    e?.stopPropagation();
    setCreatingType(null);
    setCreatingName('');
  };

  const isFolderSelected = isFolder && Boolean(selectedFolderId) && (
    selectedFolderId === item._id || selectedFolderId === item.id || selectedFolderId === item.name
  );
  const isFileSelected = !isFolder && (
    activeFileId === item._id || activeFileId === item.id || activeFileId === item.name
  );

  return (
    <div className="select-none w-full">
      {/* Node Row */}
      <div
        onClick={handleToggle}
        style={{ paddingLeft: `${depth * 14 + 12}px` }}
        className={`group flex items-center justify-between py-1 pr-2 text-xs cursor-pointer transition-colors ${
          isFolderSelected
            ? 'bg-indigo-600/25 text-white font-medium border-l-2 border-indigo-400'
            : isFileSelected
            ? 'bg-white/[0.1] text-white font-medium'
            : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.04]'
        }`}
      >
        <div className="flex items-center gap-1.5 truncate">
          {/* Chevron for folder */}
          {isFolder ? (
            <span className="w-4 h-4 flex items-center justify-center text-zinc-400 shrink-0">
              {isOpen ? (
                <ChevronDown className="w-3.5 h-3.5" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5" />
              )}
            </span>
          ) : (
            <span className="w-4 shrink-0" />
          )}

          {/* Folder or File Icon */}
          {isFolder ? (
            isOpen ? (
              <FolderOpen className="w-3.5 h-3.5 text-blue-400 fill-blue-400/20 shrink-0" />
            ) : (
              <FolderIcon className="w-3.5 h-3.5 text-blue-400 fill-blue-400/20 shrink-0" />
            )
          ) : (
            getFileIcon(item.name)
          )}

          {/* Name Label */}
          <span className="truncate">{item.name}</span>
        </div>

        {/* Hover Action Buttons */}
        <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1 transition-opacity">
          {isFolder && onAddFile && (
            <button
              onClick={(e) => handleStartCreate(e, 'file')}
              title={`New File inside ${item.name}`}
              className="p-0.5 hover:bg-white/10 rounded text-zinc-400 hover:text-white cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          )}
          {isFolder && onAddFolder && (
            <button
              onClick={(e) => handleStartCreate(e, 'folder')}
              title={`New Subfolder inside ${item.name}`}
              className="p-0.5 hover:bg-white/10 rounded text-zinc-400 hover:text-white cursor-pointer"
            >
              <FolderPlus className="w-3.5 h-3.5" />
            </button>
          )}
          {onDelete && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete(item);
              }}
              title={`Delete ${item.name}`}
              className="p-1 hover:bg-red-500/20 rounded text-zinc-400 hover:text-red-400 cursor-pointer transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Inline Input for New Item Creation */}
      {isFolder && isOpen && creatingType && (
        <form
          onSubmit={handleConfirmCreate}
          onClick={(e) => e.stopPropagation()}
          style={{ paddingLeft: `${(depth + 1) * 14 + 12}px` }}
          className="flex items-center gap-1.5 py-1 pr-2 bg-indigo-950/30 border-l-2 border-indigo-500"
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
              if (e.key === 'Escape') handleCancelCreate(e);
            }}
            placeholder={creatingType === 'folder' ? 'folder name' : 'file name (e.g. app.js)'}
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

      {/* Nested Children list */}
      {isFolder && isOpen && item.children && item.children.length > 0 && (
        <div className="flex flex-col">
          {item.children.map((child) => (
            <Folder
              key={child._id || child.id || child.name}
              item={child}
              depth={depth + 1}
              activeFileId={activeFileId}
              selectedFolderId={selectedFolderId}
              onSelectFolder={onSelectFolder}
              onSelectFile={onSelectFile}
              onAddFile={onAddFile}
              onAddFolder={onAddFolder}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Folder;
