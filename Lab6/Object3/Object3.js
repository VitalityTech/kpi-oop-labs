const { app, BrowserWindow, clipboard } = require("electron");
const os = require("os");
const path = require("path");
const { PIPES, createPipeServer, sendPipeMessage } = require("../shared/ipcPipe");

// Ізолюємо userData, щоб три процеси Electron працювали незалежно
app.setPath("userData", path.join(os.tmpdir(), "kpi-oop-lab6-object3"));

class Object3App {
  constructor() {
    this.mainWindow = null;
    this.pipeServer = null;
    this.lastPayload = null;
  }

  init() {
    app.whenReady().then(() => {
      this.createWindow();
      this.pipeServer = createPipeServer(PIPES.OBJECT3, (msg) =>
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
      title: "Object3 — Сортування вектора з буфера обміну",
      autoHideMenuBar: true,
      webPreferences: {
        nodeIntegration: true,
        contextIsolation: false,
      },
    });

    this.mainWindow.loadFile(path.join(__dirname, "index.html"));
    this.mainWindow.webContents.once("did-finish-load", () => {
      if (this.lastPayload) {
        this.mainWindow.webContents.send("display-sorted", this.lastPayload);
      }
    });
  }

  readAndSortFromClipboard() {
    const rawText = clipboard.readText() || "";
    const numbers = rawText
      .trim()
      .split(/[\s,;]+/)
      .map(Number)
      .filter((num) => !Number.isNaN(num));

    numbers.sort((a, b) => a - b);
    return numbers;
  }

  handlePipeMessage(msg) {
    if (!msg || !msg.type) return { ok: false };

    if (msg.type === "PING") {
      return { ok: true, name: "Object3", pid: process.pid };
    }

    if (msg.type === "CMD_SORT_FROM_CLIPBOARD") {
      const { bounds } = msg.payload || {};
      if (bounds && this.mainWindow && !this.mainWindow.isDestroyed()) {
        this.mainWindow.setBounds(bounds);
      }

      const sorted = this.readAndSortFromClipboard();
      this.lastPayload = { numbers: sorted, pid: process.pid };

      if (this.mainWindow && !this.mainWindow.isDestroyed()) {
        this.mainWindow.show();
        this.mainWindow.webContents.send("display-sorted", this.lastPayload);
      }

      setImmediate(() => {
        sendPipeMessage(PIPES.MANAGER, {
          type: "MSG_DONE",
          payload: { count: sorted.length, pid: process.pid },
        }).catch(() => {});
      });

      return { ok: true, count: sorted.length };
    }

    if (msg.type === "CMD_QUIT") {
      setTimeout(() => app.quit(), 50);
      return { ok: true };
    }

    return { ok: false };
  }
}

new Object3App().init();
