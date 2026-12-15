const { app, BrowserWindow, clipboard } = require("electron");
const os = require("os");
const path = require("path");
const { PIPES, createPipeServer, sendPipeMessage } = require("../shared/ipcPipe");

// Ізолюємо userData, щоб три процеси Electron працювали незалежно
app.setPath("userData", path.join(os.tmpdir(), "kpi-oop-lab6-object2"));

class Object2App {
  constructor() {
    this.mainWindow = null;
    this.pipeServer = null;
    this.lastPayload = null;
  }

  init() {
    app.whenReady().then(() => {
      this.createWindow();
      this.pipeServer = createPipeServer(PIPES.OBJECT2, (msg) =>
        this.handlePipeMessage(msg)
      );
    });

    app.on("window-all-closed", () => {
      if (this.pipeServer) {
        this.pipeServer.close();
      }
      app.quit();
    });
  }

  createWindow() {
    this.mainWindow = new BrowserWindow({
      width: 560,
      height: 400,
      title: "Object2 — Генератор вектора (double)",
      autoHideMenuBar: true,
      webPreferences: {
        nodeIntegration: true,
        contextIsolation: false,
      },
    });

    this.mainWindow.loadFile(path.join(__dirname, "index.html"));
    this.mainWindow.webContents.once("did-finish-load", () => {
      if (this.lastPayload) {
        this.mainWindow.webContents.send("display-vector", this.lastPayload);
      }
    });
  }

  generateVector(n, min, max) {
    const numbers = [];
    for (let i = 0; i < n; i += 1) {
      const value = min + Math.random() * (max - min);
      numbers.push(Number(value.toFixed(2)));
    }
    return numbers;
  }

  handlePipeMessage(msg) {
    if (!msg || !msg.type) return { ok: false };

    if (msg.type === "PING") {
      return { ok: true, name: "Object2", pid: process.pid };
    }

    if (msg.type === "CMD_GENERATE") {
      const { n, min, max, bounds } = msg.payload || {};
      if (bounds && this.mainWindow && !this.mainWindow.isDestroyed()) {
        this.mainWindow.setBounds(bounds);
      }

      const numbers = this.generateVector(n, min, max);
      clipboard.writeText(numbers.map((v) => v.toFixed(2)).join("\t"));

      this.lastPayload = { n, min, max, numbers, pid: process.pid };
      if (this.mainWindow && !this.mainWindow.isDestroyed()) {
        this.mainWindow.show();
        this.mainWindow.webContents.send("display-vector", this.lastPayload);
      }

      setImmediate(() => {
        sendPipeMessage(PIPES.MANAGER, {
          type: "MSG_DATA_READY",
          payload: { count: numbers.length, pid: process.pid },
        }).catch(() => {});
      });

      return { ok: true, count: numbers.length };
    }

    if (msg.type === "CMD_QUIT") {
      setTimeout(() => app.quit(), 50);
      return { ok: true };
    }

    return { ok: false };
  }
}

new Object2App().init();
