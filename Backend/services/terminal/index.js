import express from "express";
import dotenv from "dotenv";
import { connectDb } from "./config/db.js";
import http from "http";
import { Server } from "socket.io";
import os from "os";
import path from "path";
import fs from "fs/promises";
import pty from "node-pty";

dotenv.config();
const port = process.env.PORT || 8005;

const app = express();
app.use(express.json());

const fileServiceUrl = process.env.FILE_SERVICE_URL || "http://localhost:8003";
const WORKSPACE_ROOT = path.join(os.tmpdir(), "vertex-ai");
const SHELL = process.platform === "win32" ? "powershell.exe" : (process.env.SHELL || "bash");

const sessions = new Map();

const send = (socket, data) => {
  if (!socket || !socket.connected) {
    return;
  }
  socket.emit("terminal:data", String(data ?? ""));
};

const safeName = (name) => {
  if (!name || name === "." || name === "..") {
    throw new Error(`Invalid file/folder name: ${name}`);
  }
  return path.basename(name);
};

const workspace = (projectId) => {
  return path.join(WORKSPACE_ROOT, String(projectId));
};

const normaliseCols = (cols) => {
  const value = Number(cols);
  if (!Number.isFinite(value)) {
    return 80;
  }
  return Math.max(20, Math.min(500, Math.floor(value)));
};

const normaliseRows = (rows) => {
  const value = Number(rows);
  if (!Number.isFinite(value)) {
    return 30;
  }
  return Math.max(3, Math.min(200, Math.floor(value)));
};

const getTree = async (projectId, userId) => {
  const url = `${fileServiceUrl}/tree/${projectId}`;
  const response = await fetch(url, {
    headers: {
      "x-user-id": String(userId),
    },
  });

  const text = await response.text();
  let data = {};

  try {
    data = text ? JSON.parse(text) : {};
  } catch (error) {
    data = { message: text };
  }

  if (!response.ok) {
    throw new Error(
      data?.message || `File Service returned ${response.status}`,
    );
  }
  return Array.isArray(data) ? data : [];
};

const writeNodes = async (nodes, directory) => {
  if (!Array.isArray(nodes)) {
    return;
  }
  for (const node of nodes) {
    if (!node || !node.name) continue;
    const name = safeName(node.name);
    const target = path.join(directory, name);
    if (node.type === "folder") {
      await fs.mkdir(target, { recursive: true });
      await writeNodes(node.children || [], target);
      continue;
    }
    if (node.type === "file") {
      await fs.mkdir(path.dirname(target), { recursive: true });
      await fs.writeFile(target, node.content || "", "utf8");
    }
  }
};

const syncProject = async (projectId, userId) => {
  const root = workspace(projectId);
  await fs.mkdir(root, { recursive: true });

  try {
    const tree = await getTree(projectId, userId);
    if (tree.length === 1 && tree[0]?.type === "folder") {
      await writeNodes(tree[0].children || [], root);
    } else {
      await writeNodes(tree, root);
    }
    return { tree, root };
  } catch (err) {
    console.warn("Failed to sync project tree from file service:", err.message);
    return { tree: [], root };
  }
};

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
    credentials: true,
  },
});

const handleTerminalInit = async (socket, { projectId, userId, cols = 80, rows = 30 }) => {
  try {
    projectId = String(projectId || "");
    userId = String(userId || "");

    if (!projectId) {
      throw new Error("ProjectId is required");
    }

    const existingSession = sessions.get(socket.id);
    if (existingSession) {
      try {
        existingSession.ptyProcess.kill();
      } catch (error) {}
      sessions.delete(socket.id);
    }

    cols = normaliseCols(cols);
    rows = normaliseRows(rows);
    const { root } = await syncProject(projectId, userId);

    const ptyProcess = pty.spawn(SHELL, [], {
      name: "xterm-256color",
      cols,
      rows,
      cwd: root,
      env: {
        ...process.env,
        FORCE_COLOR: "1",
      },
    });

    ptyProcess.onData((data) => {
      send(socket, data);
    });

    ptyProcess.onExit(({ exitCode }) => {
      send(socket, `\r\n\x1b[33m[Process completed with exit code ${exitCode}]\x1b[0m\r\n`);
      const session = sessions.get(socket.id);
      if (session?.ptyProcess === ptyProcess) {
        sessions.delete(socket.id);
      }
    });

    sessions.set(socket.id, {
      projectId,
      userId,
      cwd: root,
      ptyProcess,
    });

    socket.emit("terminal:ready", { cols, rows, cwd: root });
  } catch (error) {
    console.error("terminal:init error:", error);
    socket.emit("terminal:error", { message: error.message || "Failed to initialize terminal session" });
  }
};

io.on("connection", (socket) => {
  console.log("Terminal socket connected:", socket.id);

  socket.on("terminal:init", (payload) => handleTerminalInit(socket, payload));
  socket.on("terminali:init", (payload) => handleTerminalInit(socket, payload));

  socket.on("terminal:write", (data) => {
    const session = sessions.get(socket.id);
    if (!session) {
      return;
    }
    session.ptyProcess.write(String(data));
  });

  socket.on("terminal:resize", ({ cols, rows }) => {
    const session = sessions.get(socket.id);
    if (!session) {
      return;
    }
    cols = normaliseCols(cols);
    rows = normaliseRows(rows);
    try {
      session.ptyProcess.resize(cols, rows);
    } catch (err) {
      console.warn("Resize error:", err.message);
    }
  });

  socket.on("disconnect", () => {
    console.log("Terminal socket disconnected:", socket.id);
    const session = sessions.get(socket.id);
    if (session) {
      try {
        session.ptyProcess.kill();
      } catch (e) {}
      sessions.delete(socket.id);
    }
  });
});

app.get("/health", (req, res) => {
  return res.json({
    success: true,
    service: "terminal",
    activeSessions: sessions.size,
  });
});

server.listen(port, () => {
  connectDb();
  console.log(`Terminal service is running on port ${port}`);
});
