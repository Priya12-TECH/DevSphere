import React, { useState, useEffect } from 'react';
import MonacoEditor from '@monaco-editor/react';
import Preview from './Preview';
import Terminal from './Terminal';
import {
  Code2,
  Eye,
  Save,
  Check,
  X,
} from 'lucide-react';
import { getFileIcon } from './Folder';

// Helper to determine Monaco language from file name
const getMonacoLanguage = (fileName = '') => {
  const ext = fileName.split('.').pop()?.toLowerCase();
  switch (ext) {
    case 'js':
    case 'jsx':
    case 'mjs':
      return 'javascript';
    case 'ts':
    case 'tsx':
      return 'typescript';
    case 'html':
    case 'htm':
      return 'html';
    case 'css':
    case 'scss':
      return 'css';
    case 'json':
      return 'json';
    case 'md':
      return 'markdown';
    default:
      return 'plaintext';
  }
};

// Helper for tab accent line color based on file extension
const getTabAccentColor = (fileName = '') => {
  const ext = fileName.split('.').pop()?.toLowerCase();
  switch (ext) {
    case 'js':
    case 'jsx':
      return 'border-b-2 border-yellow-400 text-yellow-300';
    case 'css':
    case 'scss':
      return 'border-b-2 border-purple-400 text-purple-300';
    case 'html':
      return 'border-b-2 border-orange-500 text-orange-400';
    case 'json':
      return 'border-b-2 border-amber-300 text-amber-200';
    default:
      return 'border-b-2 border-indigo-400 text-indigo-300';
  }
};

const Editor = ({
  openFiles = [],
  activeFile = null,
  onSelectTab,
  onCloseTab,
  onSaveFile,
  isPreviewMode = false,
  onTogglePreview,
  projectName = 'Project',
  projectId,
  userId,
  isTerminalOpen = true,
  setIsTerminalOpen,
}) => {
  const [editorValue, setEditorValue] = useState('');
  const [isSaved, setIsSaved] = useState(true);
  const [saving, setSaving] = useState(false);

  // Sync editorValue when activeFile changes
  useEffect(() => {
    if (activeFile) {
      setEditorValue(activeFile.content || '');
      setIsSaved(true);
    } else {
      setEditorValue('');
    }
  }, [activeFile?._id, activeFile?.id, activeFile?.name]);

  // Handle Ctrl+S / Cmd+S save hotkey
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        handleSave();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeFile, editorValue]);

  const handleEditorChange = (value) => {
    setEditorValue(value || '');
    setIsSaved(false);
  };

  const handleSave = async () => {
    if (!activeFile) return;
    setSaving(true);
    try {
      if (onSaveFile) {
        await onSaveFile(activeFile.name, editorValue, activeFile._id || activeFile.id);
      }
      setIsSaved(true);
    } catch (err) {
      console.error('Error saving file:', err);
    } finally {
      setTimeout(() => setSaving(false), 500);
    }
  };

  return (
    <div className="w-full h-full flex flex-col bg-[#0b0c10] overflow-hidden select-none relative">
      {/* Top Header Row: Tabs on Left + Mode Toggle Pill on Right */}
      <div className="h-10 bg-[#0d0e13] border-b border-white/[0.08] flex items-center justify-between px-2 gap-2 shrink-0">
        {/* Open File Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto h-full scrollbar-none py-1">
          {openFiles.length > 0 ? (
            openFiles.map((file) => {
              const isSelected = (activeFile?._id || activeFile?.id) === (file._id || file.id);
              return (
                <div
                  key={file._id || file.id || file.name}
                  onClick={() => onSelectTab && onSelectTab(file)}
                  className={`h-full flex items-center gap-2 px-3 text-xs font-medium cursor-pointer rounded-t transition-all group shrink-0 ${
                    isSelected
                      ? `bg-[#151720] text-white shadow-sm ${getTabAccentColor(file.name)}`
                      : 'bg-transparent text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.03]'
                  }`}
                >
                  {getFileIcon(file.name)}
                  <span className="truncate max-w-[120px]">{file.name}</span>
                  {/* Close Tab Button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onCloseTab && onCloseTab(file);
                    }}
                    className="p-0.5 rounded opacity-0 group-hover:opacity-100 hover:bg-white/[0.1] text-zinc-400 hover:text-white transition-opacity"
                    title="Close tab"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              );
            })
          ) : (
            <div className="text-xs text-zinc-500 italic px-2">No files open</div>
          )}
        </div>

        {/* Mode Toggle Pill (Editor / Preview) */}
        <div className="flex items-center bg-[#151720] border border-white/[0.08] p-0.5 rounded-lg shrink-0">
          <button
            onClick={() => onTogglePreview && onTogglePreview(false)}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium cursor-pointer transition-all ${
              !isPreviewMode
                ? 'bg-[#272935] text-white shadow-sm font-semibold'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.04]'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>Editor</span>
          </button>
          <button
            onClick={() => onTogglePreview && onTogglePreview(true)}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium cursor-pointer transition-all ${
              isPreviewMode
                ? 'bg-[#272935] text-white shadow-sm font-semibold'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.04]'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Preview</span>
          </button>
        </div>
      </div>

      {/* Main Canvas Area */}
      {isPreviewMode ? (
        <div className="flex-1 w-full h-full overflow-hidden">
          <Preview
            projectName={projectName}
            files={openFiles}
            currentFile={activeFile}
          />
        </div>
      ) : activeFile ? (
        <div className="flex-1 flex flex-col overflow-hidden relative">
          {/* Sub-bar: Active File details + Save Button */}
          <div className="h-9 bg-[#111218] border-b border-white/[0.06] px-4 flex items-center justify-between text-xs shrink-0">
            <div className="flex items-center gap-2">
              {getFileIcon(activeFile.name)}
              <span className="font-mono text-zinc-200 font-medium">{activeFile.name}</span>
              {!isSaved && (
                <span className="w-2 h-2 rounded-full bg-amber-400" title="Unsaved changes" />
              )}
            </div>

            {/* Blue Save Button */}
            <button
              onClick={handleSave}
              disabled={saving}
              className="bg-blue-600 hover:bg-blue-500 active:scale-95 text-white font-medium text-xs px-3 py-1 rounded-md flex items-center gap-1.5 transition-all cursor-pointer shadow-sm shadow-blue-600/30"
              title="Save file (Ctrl + S)"
            >
              {saving ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Saved!</span>
                </>
              ) : (
                <>
                  <Save className="w-3.5 h-3.5" />
                  <span>Save</span>
                </>
              )}
            </button>
          </div>

          {/* Monaco Editor Container */}
          <div className="flex-1 w-full bg-[#1e1e1e] overflow-hidden">
            <MonacoEditor
              height="100%"
              language={getMonacoLanguage(activeFile.name)}
              theme="vs-dark"
              value={editorValue}
              onChange={handleEditorChange}
              options={{
                fontSize: 14,
                fontFamily: "'Fira Code', 'Cascadia Code', Consolas, monospace",
                lineNumbers: 'on',
                roundedSelection: true,
                scrollBeyondLastLine: false,
                automaticLayout: true,
                tabSize: 2,
                cursorBlinking: 'smooth',
                cursorSmoothCaretAnimation: 'on',
                formatOnPaste: true,
                formatOnType: true,
                minimap: { enabled: false },
                padding: { top: 12 },
              }}
            />
          </div>
        </div>
      ) : (
        /* Empty State: No File Open (Image 2) */
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center select-none bg-[#090a0f]">
          <div className="w-16 h-16 rounded-full border border-white/[0.12] flex items-center justify-center mb-4 text-zinc-500">
            <span className="w-3 h-3 rounded-full border-2 border-zinc-500" />
          </div>
          <h2 className="text-base font-semibold text-zinc-200 mb-1">No File Open</h2>
          <p className="text-xs text-zinc-500 max-w-xs leading-relaxed">
            Select a file from Explorer to start editing
          </p>
        </div>
      )}

      {/* Real Backend-Powered Terminal Drawer */}
      <Terminal
        projectId={projectId}
        userId={userId}
        projectName={projectName}
        isOpen={isTerminalOpen}
        onClose={() => setIsTerminalOpen && setIsTerminalOpen(false)}
      />
    </div>
  );
};

export default Editor;
