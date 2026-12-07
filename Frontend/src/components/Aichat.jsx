import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  Send,
  Square,
  Trash2,
  X,
  Code2,
  Copy,
  Check,
  ChevronDown,
  ChevronRight,
  FilePlus,
  FileEdit,
  FolderPlus,
  AlertCircle,
  Wrench,
  CornerDownLeft,
  Bot,
  User,
  RotateCw,
} from 'lucide-react';
import { streamAiChat } from '../features/ai';

const QUICK_PROMPTS = [
  '⚡ Create an animated hero section',
  '📄 Add a modern contact form component',
  '🎨 Add dark theme styling and animations',
  '🛒 Build a shopping cart with total calculator',
];

const Aichat = ({
  projectId,
  projectName = 'Project',
  onClose,
  onRefreshTree,
  onApplyCode,
  onFileCreated,
  onFileUpdated,
  onFileDeleted,
}) => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const [expandedTools, setExpandedTools] = useState({});

  const messagesEndRef = useRef(null);
  const abortControllerRef = useRef(null);
  const textareaRef = useRef(null);

  // Auto-scroll to bottom of messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isGenerating]);

  // Copy snippet helper
  const handleCopy = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const toggleTools = (msgIndex) => {
    setExpandedTools((prev) => ({
      ...prev,
      [msgIndex]: !prev[msgIndex],
    }));
  };

  // Stop generation
  const handleStop = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsGenerating(false);
  };

  // Send message to AI Service
  const handleSend = async (customPrompt) => {
    const textToSend = (typeof customPrompt === 'string' ? customPrompt : input).trim();
    if (!textToSend || isGenerating) return;

    if (!projectId) {
      alert('Please open or create a project before chatting with AI.');
      return;
    }

    const userMsg = {
      id: 'user-' + Date.now(),
      role: 'user',
      content: textToSend,
      timestamp: new Date(),
    };

    const assistantMsgId = 'assistant-' + Date.now();
    const initialAssistantMsg = {
      id: assistantMsgId,
      role: 'assistant',
      content: '',
      tools: [],
      timestamp: new Date(),
    };

    // Prepare history for backend LangChain (role: "user" | "assistant")
    const historyPayload = messages
      .filter((m) => m.role === 'user' || m.role === 'assistant')
      .slice(-6)
      .map((m) => ({
        role: m.role,
        content: m.content || '',
      }));

    setMessages((prev) => [...prev, userMsg, initialAssistantMsg]);
    setInput('');
    setIsGenerating(true);

    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    try {
      await streamAiChat({
        projectId,
        message: textToSend,
        history: historyPayload,
        signal: abortController.signal,
        onEvent: ({ type, data }) => {
          if (!data) return;

          setMessages((prev) => {
            return prev.map((msg) => {
              if (msg.id !== assistantMsgId) return msg;

              const updatedMsg = { ...msg };

              if (type === 'message') {
                // Agent message chunk or final text
                if (data.content) {
                  updatedMsg.content = data.content;
                }
              } else if (type === 'tool_start') {
                // Agent started running a tool
                const newTool = {
                  id: 'tool-' + Date.now() + Math.random(),
                  name: data.tool,
                  args: data.args || {},
                  status: 'running',
                };
                updatedMsg.tools = [...(updatedMsg.tools || []), newTool];
              } else if (type === 'file_created') {
                // Backend created a new file
                const file = data.file || data;
                updatedMsg.tools = [
                  ...(updatedMsg.tools || []),
                  {
                    id: 'fc-' + Date.now(),
                    name: 'create_file',
                    status: 'success',
                    description: `Created file: ${file.name || 'new file'}`,
                    file,
                  },
                ];
                if (onFileCreated) onFileCreated(file);
                if (onRefreshTree) onRefreshTree();
              } else if (type === 'folder_created') {
                // Backend created a new folder
                const folder = data.folder || data;
                updatedMsg.tools = [
                  ...(updatedMsg.tools || []),
                  {
                    id: 'foc-' + Date.now(),
                    name: 'create_folder',
                    status: 'success',
                    description: `Created folder: ${folder.name || 'folder'}`,
                    folder,
                  },
                ];
                if (onRefreshTree) onRefreshTree();
              } else if (type === 'file_updated') {
                // Backend updated a file
                const file = data.file || data;
                updatedMsg.tools = [
                  ...(updatedMsg.tools || []),
                  {
                    id: 'fu-' + Date.now(),
                    name: 'update_file',
                    status: 'success',
                    description: `Updated file: ${file.name || 'file'}`,
                    file,
                  },
                ];
                if (onFileUpdated) onFileUpdated(file);
                if (onRefreshTree) onRefreshTree();
              } else if (type === 'file_deleted') {
                // Backend deleted a file
                const file = data.file || data;
                updatedMsg.tools = [
                  ...(updatedMsg.tools || []),
                  {
                    id: 'fd-' + Date.now(),
                    name: 'delete_file',
                    status: 'success',
                    description: `Deleted file ${file._id || ''}`,
                    file,
                  },
                ];
                if (onFileDeleted) onFileDeleted(file);
                if (onRefreshTree) onRefreshTree();
              } else if (type === 'tool_result') {
                // Completed tool call
                const tools = [...(updatedMsg.tools || [])];
                if (tools.length > 0) {
                  tools[tools.length - 1].status = 'success';
                  tools[tools.length - 1].result = data;
                }
                updatedMsg.tools = tools;
              } else if (type === 'done') {
                if (data.message && !updatedMsg.content) {
                  updatedMsg.content = data.message;
                }
                if (onRefreshTree) onRefreshTree();
              } else if (type === 'error') {
                updatedMsg.error = data.message || 'AI generation encountered an error';
              }

              return updatedMsg;
            });
          });
        },
      });
    } catch (err) {
      if (err.name === 'AbortError') {
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantMsgId
              ? { ...msg, content: (msg.content || '') + '\n\n*(Generation stopped by user)*' }
              : msg
          )
        );
      } else {
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantMsgId
              ? {
                  ...msg,
                  error: err.message || 'Failed to connect to AI server. Please make sure AI service is running.',
                }
              : msg
          )
        );
      }
    } finally {
      setIsGenerating(false);
      abortControllerRef.current = null;
      if (onRefreshTree) onRefreshTree();
    }
  };

  // Helper to render code blocks and text
  const renderFormattedContent = (content = '') => {
    const parts = content.split(/(```[\s\S]*?```)/g);

    return parts.map((part, idx) => {
      if (part.startsWith('```') && part.endsWith('```')) {
        const lines = part.slice(3, -3).trim().split('\n');
        const language = lines[0].trim();
        const code = (lines.length > 1 ? lines.slice(1).join('\n') : lines.join('\n')).trim();
        const snippetId = `snippet-${idx}`;

        return (
          <div
            key={idx}
            className="my-2.5 rounded-xl bg-[#090a0f] border border-white/[0.08] overflow-hidden font-mono text-[11px] shadow-sm"
          >
            <div className="bg-[#12131b] px-3 py-1.5 flex items-center justify-between border-b border-white/[0.06] text-zinc-400">
              <span className="flex items-center gap-1.5 text-[10px] uppercase font-semibold text-indigo-400">
                <Code2 className="w-3.5 h-3.5" />
                {language || 'code'}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCopy(code, snippetId)}
                  className="flex items-center gap-1 hover:text-white cursor-pointer px-2 py-0.5 rounded hover:bg-white/[0.08] transition-colors"
                  title="Copy code"
                >
                  {copiedId === snippetId ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-400" />
                      <span className="text-[10px] text-emerald-400 font-medium">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span className="text-[10px]">Copy</span>
                    </>
                  )}
                </button>
                {onApplyCode && (
                  <button
                    type="button"
                    onClick={() => onApplyCode(code)}
                    className="text-[10px] bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-300 px-2 py-0.5 rounded cursor-pointer transition-colors"
                    title="Insert code into currently active file in Editor"
                  >
                    Insert to File
                  </button>
                )}
              </div>
            </div>
            <pre className="p-3 overflow-x-auto text-zinc-300 leading-relaxed font-mono">
              <code>{code}</code>
            </pre>
          </div>
        );
      }

      return (
        <p key={idx} className="whitespace-pre-wrap leading-relaxed">
          {part}
        </p>
      );
    });
  };

  return (
    <aside className="w-80 md:w-96 bg-[#0c0d12] flex flex-col h-full border-l border-white/[0.08] select-none shrink-0 z-10 transition-all duration-200">
      {/* Chat Title Header */}
      <div className="h-10 px-4 border-b border-white/[0.08] flex items-center justify-between text-xs font-semibold text-zinc-300 bg-[#0e0f14]">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded-md bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
            <Sparkles className="w-3.5 h-3.5" />
          </div>
          <span>AI Assistant</span>
          <span className="text-[10px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.2 rounded-full font-mono font-normal flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Agent
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setMessages([])}
            className="p-1 hover:text-white text-zinc-500 rounded cursor-pointer transition-colors"
            title="Clear Chat History"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="p-1 hover:text-white text-zinc-500 rounded cursor-pointer transition-colors"
              title="Close Chat"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Chat Messages Body Area */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 text-xs font-sans">
        {messages.length === 0 ? (
          /* Empty Chat Initial State */
          <div className="flex-1 flex flex-col items-center justify-center text-center p-4 my-auto select-none">
            <div className="w-14 h-14 rounded-2xl bg-[#14151f] border border-white/[0.08] flex items-center justify-center mb-4 shadow-xl shadow-black/40">
              <Sparkles className="w-7 h-7 text-indigo-400" />
            </div>
            <h3 className="text-sm font-semibold text-zinc-200 mb-1">
              What do you want to build?
            </h3>
            <p className="text-zinc-500 text-xs leading-relaxed max-w-[240px] mb-5">
              Ask me to build, create, or modify files in <span className="text-indigo-400 font-medium">{projectName}</span>.
            </p>

            {/* Quick Prompts */}
            <div className="w-full flex flex-col gap-1.5 text-left">
              <span className="text-[10px] text-zinc-600 uppercase font-semibold px-1">
                Suggested Prompts
              </span>
              {QUICK_PROMPTS.map((promptText, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => handleSend(promptText)}
                  className="w-full text-left p-2.5 rounded-xl bg-[#13141c] hover:bg-[#1a1b26] border border-white/[0.06] hover:border-indigo-500/40 text-zinc-300 text-[11px] transition-all cursor-pointer shadow-sm hover:shadow"
                >
                  {promptText}
                </button>
              ))}
            </div>
          </div>
        ) : (
          /* Messages List */
          messages.map((msg, index) => {
            const isUser = msg.role === 'user';
            const hasTools = msg.tools && msg.tools.length > 0;
            const isToolsExpanded = expandedTools[index];

            return (
              <div
                key={msg.id || index}
                className={`flex flex-col gap-1.5 ${isUser ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[92%] rounded-2xl px-3.5 py-2.5 leading-relaxed text-xs shadow-sm ${
                    isUser
                      ? 'bg-indigo-600 text-white rounded-br-none shadow-indigo-600/20'
                      : 'bg-[#151722] text-zinc-200 border border-white/[0.06] rounded-bl-none'
                  }`}
                >
                  {/* Tool Invocations Dropdown / Log for Assistant */}
                  {!isUser && hasTools && (
                    <div className="mb-2 rounded-xl bg-[#0e0f17] border border-white/[0.06] p-2 text-[11px] font-mono">
                      <button
                        type="button"
                        onClick={() => toggleTools(index)}
                        className="w-full flex items-center justify-between text-indigo-400 hover:text-indigo-300 cursor-pointer font-medium"
                      >
                        <span className="flex items-center gap-1.5">
                          <Wrench className="w-3 h-3" />
                          <span>Tool Actions ({msg.tools.length})</span>
                        </span>
                        {isToolsExpanded ? (
                          <ChevronDown className="w-3 h-3" />
                        ) : (
                          <ChevronRight className="w-3 h-3" />
                        )}
                      </button>

                      {isToolsExpanded && (
                        <div className="mt-2 pt-2 border-t border-white/[0.06] flex flex-col gap-1.5 text-zinc-400">
                          {msg.tools.map((t, tIdx) => (
                            <div
                              key={tIdx}
                              className="flex items-center gap-2 py-0.5 px-1 rounded bg-black/20 text-[10px]"
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  t.status === 'running'
                                    ? 'bg-amber-400 animate-ping'
                                    : 'bg-emerald-400'
                                }`}
                              />
                              <span className="font-semibold text-zinc-300">{t.name}:</span>
                              <span className="truncate text-zinc-400">
                                {t.description || JSON.stringify(t.args || {})}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Main Message Text / Markdown */}
                  {msg.content ? (
                    renderFormattedContent(msg.content)
                  ) : !isUser && !msg.error ? (
                    <div className="flex items-center gap-2 text-zinc-400 italic py-1">
                      <Sparkles className="w-3.5 h-3.5 text-indigo-400 animate-spin" />
                      <span>Agent is crafting code and files...</span>
                    </div>
                  ) : null}

                  {/* Error Card if any */}
                  {msg.error && (
                    <div className="mt-2 p-2.5 rounded-lg bg-red-950/40 border border-red-500/30 text-red-300 flex items-start gap-2 text-[11px]">
                      <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                      <span>{msg.error}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}

        {/* Live Generating Spinner */}
        {isGenerating && (
          <div className="flex items-center gap-2 text-zinc-400 text-xs italic px-1">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400 animate-spin" />
            <span>AI Agent is working...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Chat Input Toolbar Area */}
      <div className="p-3 bg-[#0a0b0e] border-t border-white/[0.08] flex flex-col gap-2">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex flex-col gap-2"
        >
          <div className="relative flex items-center bg-[#13141c] border border-white/[0.1] rounded-xl px-3 py-2 focus-within:border-indigo-500/60 transition-colors shadow-inner">
            <input
              ref={textareaRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              disabled={isGenerating}
              placeholder={isGenerating ? 'AI is generating...' : 'Ask AI to build or edit files...'}
              className="w-full bg-transparent text-xs text-white placeholder:text-zinc-500 outline-none selection:bg-indigo-600 disabled:opacity-50"
            />

            {isGenerating ? (
              <button
                type="button"
                onClick={handleStop}
                className="p-1.5 bg-red-600 hover:bg-red-500 text-white rounded-lg transition-transform active:scale-95 cursor-pointer ml-1 shrink-0"
                title="Stop Generation"
              >
                <Square className="w-3.5 h-3.5 fill-white" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={!input.trim()}
                className="p-1.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-30 disabled:hover:bg-indigo-600 text-white rounded-lg transition-transform active:scale-95 cursor-pointer ml-1 shrink-0"
                title="Send Message"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center justify-between text-[10px] text-zinc-500 px-1">
            <span>Powered by DeepSeek / LangGraph Agent</span>
            <span>Enter to send</span>
          </div>
        </form>
      </div>
    </aside>
  );
};

export default Aichat;
