import React, { useState, useEffect, useMemo } from 'react';
import {
  RotateCw,
  ExternalLink,
  Smartphone,
  Tablet,
  Monitor,
  Lock,
  ArrowLeft,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

const Preview = ({ projectName = 'Project', files = [], currentFile = null }) => {
  const [viewport, setViewport] = useState('desktop'); // 'desktop' | 'tablet' | 'mobile'
  const [reloadKey, setReloadKey] = useState(0);
  const [url, setUrl] = useState('http://localhost:5173');

  // Find HTML, CSS, and JS from the files list or current file
  const compiledSrcDoc = useMemo(() => {
    // Flatten files if it's a tree
    const flatFiles = [];
    const flatten = (items) => {
      if (!items) return;
      if (Array.isArray(items)) {
        items.forEach((it) => flatten(it));
        return;
      }
      if (items.children && Array.isArray(items.children)) {
        items.children.forEach((it) => flatten(it));
      }
      if (items.type === 'file' || items.content !== undefined || items.name?.includes('.')) {
        flatFiles.push(items);
      }
    };
    flatten(files);

    // Look for index.html or any html file
    const htmlFile =
      flatFiles.find((f) => f.name?.toLowerCase().endsWith('.html')) ||
      (currentFile?.name?.toLowerCase().endsWith('.html') ? currentFile : null);

    // Look for css file
    const cssFile = flatFiles.find((f) => f.name?.toLowerCase().endsWith('.css'));

    // Look for client JS file
    const jsFile = flatFiles.find(
      (f) =>
        f.name?.toLowerCase().endsWith('.js') &&
        !f.name?.toLowerCase().includes('server')
    );

    let html = htmlFile?.content;
    const css = cssFile?.content || '';
    const js = jsFile?.content || '';

    // If no HTML found, provide a rich default preview
    if (!html) {
      html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${projectName}</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      margin: 0;
      padding: 40px 20px;
      background: #0f172a;
      color: #f8fafc;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
    }
    .badge {
      display: inline-block;
      padding: 6px 14px;
      border-radius: 9999px;
      background: rgba(99, 102, 241, 0.15);
      border: 1px solid rgba(99, 102, 241, 0.3);
      color: #818cf8;
      font-size: 13px;
      font-weight: 600;
      margin-bottom: 20px;
    }
    h1 { font-size: 32px; margin-bottom: 12px; color: #38bdf8; }
    p { font-size: 16px; color: #94a3b8; max-width: 500px; line-height: 1.6; }
  </style>
</head>
<body>
  <div class="badge">Live Project Preview</div>
  <h1>${projectName}</h1>
  <p>Create or open <code>index.html</code> in the Explorer to live-preview your application here.</p>
</body>
</html>`;
    }

    // Inject CSS if present and not already embedded
    if (css && !html.includes(css)) {
      if (html.includes('</head>')) {
        html = html.replace('</head>', `<style>${css}</style></head>`);
      } else {
        html = `<style>${css}</style>` + html;
      }
    }

    // Inject JS if present and not already embedded
    if (js && !html.includes(js)) {
      if (html.includes('</body>')) {
        html = html.replace('</body>', `<script>${js}</script></body>`);
      } else {
        html = html + `<script>${js}</script>`;
      }
    }

    return html;
  }, [files, currentFile, projectName, reloadKey]);

  const handleOpenNewTab = () => {
    const blob = new Blob([compiledSrcDoc], { type: 'text/html' });
    const blobUrl = URL.createObjectURL(blob);
    window.open(blobUrl, '_blank');
  };

  const getViewportWidth = () => {
    switch (viewport) {
      case 'mobile':
        return 'max-w-[375px] h-[667px] my-auto';
      case 'tablet':
        return 'max-w-[768px] h-[90%] my-auto';
      default:
        return 'w-full h-full';
    }
  };

  return (
    <div className="w-full h-full flex flex-col bg-[#0b0c10] text-zinc-300 overflow-hidden select-none">
      {/* Browser Chrome Header */}
      <div className="h-11 bg-[#101117] border-b border-white/[0.08] px-3 flex items-center justify-between gap-3 shrink-0">
        {/* Navigation & Window controls */}
        <div className="flex items-center gap-3">
          {/* Traffic light dots */}
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-[#ff5f56] inline-block shadow-sm" />
            <span className="w-3 h-3 rounded-full bg-[#ffbd2e] inline-block shadow-sm" />
            <span className="w-3 h-3 rounded-full bg-[#27c93f] inline-block shadow-sm" />
          </div>

          {/* Nav arrows */}
          <div className="flex items-center gap-1 text-zinc-500">
            <button className="p-1 hover:text-zinc-300 rounded cursor-pointer transition-colors" title="Back">
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
            <button className="p-1 hover:text-zinc-300 rounded cursor-pointer transition-colors" title="Forward">
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setReloadKey((prev) => prev + 1)}
              className="p-1 hover:text-zinc-200 rounded cursor-pointer transition-colors"
              title="Reload preview"
            >
              <RotateCw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Address Bar */}
        <div className="flex-1 max-w-md bg-[#090a0d] border border-white/[0.08] rounded-md h-7 px-2.5 flex items-center gap-2 text-xs font-mono text-zinc-400">
          <Lock className="w-3 h-3 text-emerald-400 shrink-0" />
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="w-full bg-transparent outline-none text-zinc-300 text-xs selection:bg-indigo-600"
          />
        </div>

        {/* Responsive viewport switchers & open tab */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => setViewport('desktop')}
            className={`p-1.5 rounded transition-colors cursor-pointer ${
              viewport === 'desktop'
                ? 'bg-white/[0.12] text-white shadow-sm'
                : 'text-zinc-500 hover:text-zinc-300 hover:bg-white/[0.04]'
            }`}
            title="Desktop view"
          >
            <Monitor className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setViewport('tablet')}
            className={`p-1.5 rounded transition-colors cursor-pointer ${
              viewport === 'tablet'
                ? 'bg-white/[0.12] text-white shadow-sm'
                : 'text-zinc-500 hover:text-zinc-300 hover:bg-white/[0.04]'
            }`}
            title="Tablet view"
          >
            <Tablet className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setViewport('mobile')}
            className={`p-1.5 rounded transition-colors cursor-pointer ${
              viewport === 'mobile'
                ? 'bg-white/[0.12] text-white shadow-sm'
                : 'text-zinc-500 hover:text-zinc-300 hover:bg-white/[0.04]'
            }`}
            title="Mobile view"
          >
            <Smartphone className="w-3.5 h-3.5" />
          </button>

          <div className="h-4 w-[1px] bg-white/[0.1] mx-1" />

          <button
            onClick={handleOpenNewTab}
            className="p-1.5 text-zinc-400 hover:text-white rounded hover:bg-white/[0.06] transition-colors cursor-pointer"
            title="Open in new window"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Sandboxed iframe container */}
      <div className="flex-1 bg-[#07080b] p-3 flex items-center justify-center overflow-auto">
        <div
          className={`transition-all duration-300 shadow-2xl overflow-hidden rounded-lg border border-white/[0.08] bg-white ${getViewportWidth()}`}
        >
          <iframe
            key={reloadKey}
            title="Application Preview"
            srcDoc={compiledSrcDoc}
            className="w-full h-full border-none"
            sandbox="allow-scripts allow-modals allow-forms allow-same-origin"
          />
        </div>
      </div>
    </div>
  );
};

export default Preview;
