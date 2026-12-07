import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import TopBar from '../components/TopBar';
import ActivityBar from '../components/ActivityBar';
import SideBar from '../components/SideBar';
import Editor from '../components/Editor';
import Preview from '../components/Preview';
import Aichat from '../components/Aichat';
import { getTree, createFile, createFolder, deleteFile, updateFile } from '../features/file';
import { getProjects, getProjectById } from '../features/project';
import { Trash2 } from 'lucide-react';

const ProjectPage = () => {
  const { id } = useParams();
  const reduxProjects = useSelector((state) => state.projects.projects);
  const currentUser = useSelector((state) => state.user.userData);
  const [activeTab, setActiveTab] = useState('explorer');
  const [isExplorerOpen, setIsExplorerOpen] = useState(true);
  const [project, setProject] = useState(null);
  const [treeData, setTreeData] = useState([]);

  // Tabs and active file state
  const [openFiles, setOpenFiles] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [isTerminalOpen, setIsTerminalOpen] = useState(true);
  const [isChatOpen, setIsChatOpen] = useState(true);

  // Modal state
  const [itemToDelete, setItemToDelete] = useState(null);

  // Fetch project details and tree
  const fetchTree = async () => {
    try {
      // First check Redux store
      const reduxMatch = reduxProjects?.find(
        (p) => String(p._id || p.id) === String(id)
      );
      if (reduxMatch) {
        setProject(reduxMatch);
      }

      if (!reduxMatch) {
        try {
          const direct = await getProjectById(id);
          if (direct && (direct._id || direct.id)) {
            setProject(direct);
          }
        } catch (e) {}
      }

      // Fetch file tree for this project
      const tree = await getTree(id);
      if (Array.isArray(tree)) {
        setTreeData(tree);
      } else if (tree && typeof tree === 'object' && (tree._id || tree.name)) {
        setTreeData([tree]);
      } else {
        setTreeData([]);
      }
    } catch (err) {
      console.log('Error fetching project tree:', err);
    }
  };

  useEffect(() => {
    if (id) {
      fetchTree();
    }
  }, [id, reduxProjects]);

  // Handle clicking a file from Explorer
  const handleSelectFile = (file) => {
    if (!file || file.type === 'folder') return;

    // Check if file is already open
    const exists = openFiles.find(
      (f) => (f._id || f.id || f.name) === (file._id || file.id || file.name)
    );

    if (exists) {
      setSelectedFile(exists);
    } else {
      setOpenFiles((prev) => [...prev, file]);
      setSelectedFile(file);
    }
  };

  // Handle closing a tab
  const handleCloseTab = (fileToClose) => {
    const updated = openFiles.filter(
      (f) => (f._id || f.id || f.name) !== (fileToClose._id || fileToClose.id || fileToClose.name)
    );
    setOpenFiles(updated);

    if (selectedFile?._id === fileToClose._id || selectedFile?.name === fileToClose.name) {
      setSelectedFile(updated.length > 0 ? updated[updated.length - 1] : null);
    }
  };

  // Handle saving file content
  const handleSaveFile = async (name, content, fileId) => {
    // Update local openFiles and selectedFile
    setOpenFiles((prev) =>
      prev.map((f) =>
        (f._id || f.id || f.name) === (fileId || name) ? { ...f, content } : f
      )
    );

    if (selectedFile) {
      setSelectedFile((prev) => ({ ...prev, content }));
    }

    // Update backend file if fileId exists
    if (fileId && !fileId.startsWith('file-')) {
      try {
        await updateFile(name, content, fileId);
      } catch (err) {
        console.error('Backend save note:', err);
      }
    }
  };

// Tree helper to add file or folder to local tree state
const addItemToTree = (treeArray, parentId, newItem) => {
  const items = Array.isArray(treeArray) ? [...treeArray] : (treeArray ? [treeArray] : []);

  // If parentId is falsy or 'root', add at the top level (outside any folder)
  if (!parentId || parentId === 'root') {
    const filtered = items.filter((c) => c.name !== newItem.name);
    return [...filtered, newItem];
  }

  // Recursive search for parent folder
  const addToParent = (list) => {
    return list.map((item) => {
      const currentId = item._id || item.id || item.name;
      const isMatch = String(currentId) === String(parentId) || (item.name && item.name === parentId);
      if (isMatch && (item.type === 'folder' || Array.isArray(item.children))) {
        const existingChildren = Array.isArray(item.children) ? item.children : [];
        const filtered = existingChildren.filter((c) => c.name !== newItem.name);
        return {
          ...item,
          children: [...filtered, newItem],
        };
      }
      if (item.children && Array.isArray(item.children)) {
        return {
          ...item,
          children: addToParent(item.children),
        };
      }
      return item;
    });
  };

  return addToParent(items);
};

// Tree helper to remove file or folder from local tree state
const removeItemFromTree = (treeArray, targetItem) => {
  const items = Array.isArray(treeArray) ? [...treeArray] : (treeArray ? [treeArray] : []);

  const targetId = typeof targetItem === 'object' ? (targetItem._id || targetItem.id) : targetItem;
  const targetName = typeof targetItem === 'object' ? targetItem.name : targetItem;

  const removeFromList = (list) => {
    return list
      .filter((item) => {
        const cId = item._id || item.id;
        const cName = item.name;
        if (targetId && cId && String(cId) === String(targetId)) return false;
        if (targetName && cName && String(cName) === String(targetName)) return false;
        return true;
      })
      .map((item) => {
        if (item.children && Array.isArray(item.children)) {
          return {
            ...item,
            children: removeFromList(item.children),
          };
        }
        return item;
      });
  };

  return removeFromList(items);
};

  // Handle adding new file
  const handleAddFile = async (parentItem, inputName) => {
    const fileName = inputName || prompt('Enter file name (e.g. styles.css, App.jsx):');
    if (!fileName) return;

    let initialContent = `// ${fileName}\n`;
    const ext = fileName.split('.').pop()?.toLowerCase();
    if (ext === 'html') {
      initialContent = `<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8">\n  <title>${fileName}</title>\n</head>\n<body>\n  <h1>${fileName}</h1>\n</body>\n</html>\n`;
    } else if (ext === 'css') {
      initialContent = `/* Styles for ${fileName} */\n`;
    } else if (ext === 'json') {
      initialContent = `{\n  "name": "${fileName}"\n}\n`;
    } else if (ext === 'jsx' || ext === 'tsx') {
      const comp = fileName.replace(/\.[^/.]+$/, '');
      initialContent = `import React from 'react';\n\nexport default function ${comp}() {\n  return (\n    <div>\n      <h2>${comp}</h2>\n    </div>\n  );\n}\n`;
    }

    const parentId = parentItem ? (parentItem._id || parentItem.id || parentItem.name) : null;

    const newFile = {
      _id: 'file-' + Date.now(),
      name: fileName,
      type: 'file',
      content: initialContent,
      parentId: parentItem?._id || parentItem?.id || null,
    };

    // Update local tree immediately
    setTreeData((prevTree) => addItemToTree(prevTree, parentId, newFile));

    // Open in editor immediately
    setOpenFiles((prev) => {
      const exists = prev.find((f) => f.name === newFile.name);
      return exists ? prev : [...prev, newFile];
    });
    setSelectedFile(newFile);

    // Sync with backend if reachable
    try {
      const backendParentId = parentItem?._id || parentItem?.id || null;
      const sanitizedParentId =
        backendParentId && !String(backendParentId).startsWith('folder-') && !String(backendParentId).startsWith('file-')
          ? backendParentId
          : null;

      const res = await createFile(id, fileName, sanitizedParentId, initialContent, ext || 'plaintext');
      if (res && res._id) {
        newFile._id = res._id;
      }
    } catch (err) {
      console.log('Backend create file note (saved locally):', err);
    }
  };

  // Handle adding new folder
  const handleAddFolder = async (parentItem, inputName) => {
    const folderName = inputName || prompt('Enter folder name:');
    if (!folderName) return;

    const parentId = parentItem ? (parentItem._id || parentItem.id || parentItem.name) : null;

    const newFolder = {
      _id: 'folder-' + Date.now(),
      name: folderName,
      type: 'folder',
      children: [],
      parentId: parentItem?._id || parentItem?.id || null,
    };

    // Update local tree immediately
    setTreeData((prevTree) => addItemToTree(prevTree, parentId, newFolder));

    // Sync with backend if reachable
    try {
      const backendParentId = parentItem?._id || parentItem?.id || null;
      const sanitizedParentId =
        backendParentId && !String(backendParentId).startsWith('folder-') && !String(backendParentId).startsWith('file-')
          ? backendParentId
          : null;

      const res = await createFolder(id, folderName, sanitizedParentId);
      if (res && res._id) {
        newFolder._id = res._id;
      }
    } catch (err) {
      console.log('Backend create folder note (saved locally):', err);
    }
  };

  // Handle deleting item
  const handleDelete = (item) => {
    if (!item) return;
    setItemToDelete(item);
  };

  const confirmDelete = async () => {
    if (!itemToDelete) return;
    const item = itemToDelete;
    setItemToDelete(null);

    // Update local tree immediately
    setTreeData((prevTree) => removeItemFromTree(prevTree, item));

    // Remove file or its children from openFiles
    setOpenFiles((prev) => {
      const updated = prev.filter(
        (f) =>
          (f._id || f.id || f.name) !== (item._id || item.id || item.name) &&
          f.name !== item.name &&
          f.parentId !== (item._id || item.id)
      );
      return updated;
    });

    if (
      selectedFile &&
      ((selectedFile._id || selectedFile.id || selectedFile.name) ===
        (item._id || item.id || item.name) ||
        selectedFile.name === item.name ||
        selectedFile.parentId === (item._id || item.id))
    ) {
      setOpenFiles((prev) => {
        setSelectedFile(prev.length > 0 ? prev[prev.length - 1] : null);
        return prev;
      });
    }

    // Sync with backend if reachable
    try {
      if (item._id && !String(item._id).startsWith('file-') && !String(item._id).startsWith('folder-') && !String(item._id).startsWith('local-')) {
        await deleteFile(item._id || item.id);
      }
    } catch (err) {
      console.log('Backend delete note (deleted locally):', err);
    }
  };


  const projectName = project?.name || 'Project';

  return (
    <div className="h-screen w-screen bg-[#07080b] flex flex-col overflow-hidden text-white antialiased font-sans select-none">
      {/* Top Header Bar */}
      <TopBar
        projectName={projectName}
        isPreviewMode={isPreviewMode}
        onTogglePreview={() => setIsPreviewMode((prev) => !prev)}
      />

      {/* Main 3-Column IDE Workspace Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Column 1: Activity Bar (Vertical strip on far left) */}
        <ActivityBar
          activeTab={isExplorerOpen ? 'explorer' : null}
          setActiveTab={(tab) => {
            if (tab === 'explorer') setIsExplorerOpen((prev) => !prev);
          }}
          isExplorerOpen={isExplorerOpen}
          onToggleExplorer={() => setIsExplorerOpen((prev) => !prev)}
          isTerminalOpen={isTerminalOpen}
          onToggleTerminal={() => setIsTerminalOpen((prev) => !prev)}
          isChatOpen={isChatOpen}
          onToggleChat={() => setIsChatOpen((prev) => !prev)}
        />

        {/* Column 2: Explorer / Left Sidebar */}
        {isExplorerOpen && (
          <SideBar
            isProjectView={true}
            activeTab="explorer"
            treeData={treeData}
            projectName={projectName}
            activeFileId={selectedFile?._id || selectedFile?.id || selectedFile?.name}
            onSelectFile={handleSelectFile}
            onRefresh={fetchTree}
            onAddFile={handleAddFile}
            onAddFolder={handleAddFolder}
            onDelete={handleDelete}
          />
        )}

        {/* Column 3: Center Canvas (Monaco Editor OR Live Preview) */}
        <main className="flex-1 flex flex-col overflow-hidden relative bg-[#090a0e] border-r border-white/[0.06]">
          <Editor
            openFiles={openFiles}
            activeFile={selectedFile}
            onSelectTab={setSelectedFile}
            onCloseTab={handleCloseTab}
            onSaveFile={handleSaveFile}
            isPreviewMode={isPreviewMode}
            onTogglePreview={setIsPreviewMode}
            projectName={projectName}
            projectId={id}
            userId={currentUser?._id || currentUser?.id || project?.owner || 'guest'}
            isTerminalOpen={isTerminalOpen}
            setIsTerminalOpen={setIsTerminalOpen}
          />
        </main>

        {/* Column 4: Right Side AI Chat Window */}
        {isChatOpen && (
          <Aichat
            projectId={id}
            projectName={projectName}
            onClose={() => setIsChatOpen(false)}
            onRefreshTree={fetchTree}
            onApplyCode={(snippet) => {
              if (!selectedFile) return;
              const newContent = (selectedFile.content || '') + '\n\n' + snippet;
              handleSaveFile(selectedFile.name, newContent, selectedFile._id || selectedFile.id);
            }}
            onFileCreated={(file) => {
              setTreeData((prev) => addItemToTree(prev, file.parentId, file));
              setOpenFiles((prev) => {
                const exists = prev.find((f) => f.name === file.name);
                return exists ? prev : [...prev, file];
              });
              setSelectedFile(file);
            }}
            onFileUpdated={(file) => {
              setOpenFiles((prev) =>
                prev.map((f) =>
                  (f._id === file._id || f.name === file.name)
                    ? { ...f, content: file.content || '' }
                    : f
                )
              );
              if (selectedFile && (selectedFile._id === file._id || selectedFile.name === file.name)) {
                setSelectedFile((prev) => ({ ...prev, content: file.content || '' }));
              }
            }}
            onFileDeleted={(file) => {
              setTreeData((prev) => removeItemFromTree(prev, file));
              setOpenFiles((prev) => prev.filter((f) => f._id !== file._id && f.name !== file.name));
            }}
          />
        )}
      {/* Delete Confirmation Modal */}
      {itemToDelete && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#12131a] border border-white/[0.1] rounded-2xl p-5 max-w-sm w-full shadow-2xl flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400 shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div className="overflow-hidden">
                <h3 className="text-sm font-semibold text-white">
                  Delete {itemToDelete.type === 'folder' ? 'Folder' : 'File'}?
                </h3>
                <p className="text-xs text-zinc-400 mt-0.5 truncate">
                  Are you sure you want to delete <span className="text-white font-mono font-medium">"{itemToDelete.name}"</span>?
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/[0.06]">
              <button
                type="button"
                onClick={() => setItemToDelete(null)}
                className="px-3.5 py-1.5 rounded-lg text-xs font-medium text-zinc-300 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="px-4 py-1.5 rounded-lg text-xs font-medium bg-red-600 hover:bg-red-500 active:scale-95 text-white transition-all cursor-pointer shadow-sm shadow-red-600/30"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
};

export default ProjectPage;
