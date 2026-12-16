const { app, BrowserWindow, Menu, dialog, screen } = require("electron");
const { spawn } = require("child_process");
const path = require("path");
const { PIPES, createPipeServer, sendPipeMessage } = require("./shared/ipcPipe");
const { openParamsDialog } = require("./paramsDialog");

class Lab6ManagerApp {
  constructor() {
    this.mainWindow = null;
    this.pipeServer = null;
    this.lastParams = { n: 24, min: -50, max: 50 };
    this.pendingDataReady = null;
    this.pendingDone = null;
    this.isQuitting = false;
  }

  init() {
    app.whenReady().then(() => {
      this.createWindow();
      this.pipeServer = createPipeServer(PIPES.MANAGER, (msg) =>
        this.handlePipeMessage(msg)
      );
      this.log(`Lab6 менеджер запущено (PID: ${process.pid}).`);
    });

    app.on("before-quit", async (event) => {
      if (this.isQuitting) return;
      event.preventDefault();
      this.isQuitting = true;
      await this.shutdownWorkers();
      if (this.pipeServer) {
        this.pipeServer.close();
      }
      app.quit();
    });

    app.on("window-all-closed", () => {
      if (process.platform !== "darwin") {
        app.quit();
      }
    });
  }

  log(text) {
    if (this.mainWindow && !this.mainWindow.isDestroyed()) {
      this.mainWindow.webContents.send("log-message", text);
    }
  }

  handlePipeMessage(msg) {
    if (!msg || !msg.type) return { ok: false };

    if (msg.type === "MSG_DATA_READY") {
      if (this.pendingDataReady) {
        this.pendingDataReady(msg.payload || {});
        this.pendingDataReady = null;
      }
      return { ok: true };
    }

    if (msg.type === "MSG_DONE") {
      if (this.pendingDone) {
        this.pendingDone(msg.payload || {});
        this.pendingDone = null;
      }
      return { ok: true };
    }

    return { ok: false };
  }

  getLayoutBounds() {
    const wa = screen.getPrimaryDisplay().workArea;
    const pad = 16;
    const topH = Math.min(280, Math.floor(wa.height * 0.36));
    const botH = wa.height - topH - pad * 3;
    const halfW = Math.floor((wa.width - pad * 3) / 2);

    return {
      lab6: { x: wa.x + pad, y: wa.y + pad, width: Math.min(640, wa.width - pad * 2), height: topH },
      object2: { x: wa.x + pad, y: wa.y + topH + pad * 2, width: halfW, height: botH },
      object3: { x: wa.x + halfW + pad * 2, y: wa.y + topH + pad * 2, width: halfW, height: botH },
    };
  }

  async isPipeAlive(pipeName) {
    try {
      const res = await sendPipeMessage(pipeName, { type: "PING" }, 600);
      return res && res.ok ? res : null;
    } catch {
      return null;
    }
  }

  async ensureProgramRunning(name, pipeName, appDir) {
    const existing = await this.isPipeAlive(pipeName);
    if (existing) {
      this.log(`Програма ${name} вже запущена (PID: ${existing.pid}) — повторне підключення.`);
      return existing.pid;
    }

    this.log(`Запуск незалежної програми ${name}...`);
    const child = spawn(process.execPath, [appDir], {
      detached: false,
      stdio: "ignore",
    });

    for (let attempt = 0; attempt < 30; attempt += 1) {
      await new Promise((r) => setTimeout(r, 200));
      const alive = await this.isPipeAlive(pipeName);
      if (alive) {
        this.log(`Програма ${name} готова (PID: ${alive.pid || child.pid}).`);
        return alive.pid || child.pid;
      }
    }

    throw new Error(`Не вдалося дочекатися запуску ${name}`);
  }

  waitForEvent(setterName, timeoutMs = 10000) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this[setterName] = null;
        reject(new Error(`Таймаут очікування відповіді (${setterName})`));
      }, timeoutMs);

      this[setterName] = (payload) => {
        clearTimeout(timer);
        resolve(payload);
      };
    });
  }

  async executeWorkflow() {
    const params = await openParamsDialog(this.mainWindow, this.lastParams);
    if (!params || !params.confirmed) return;

    this.lastParams = { n: params.n, min: params.min, max: params.max };
    const layout = this.getLayoutBounds();

    if (this.mainWindow && !this.mainWindow.isDestroyed()) {
      this.mainWindow.setBounds(layout.lab6);
    }

    try {
      this.log(`Початок роботи: n=${params.n}, Min=${params.min}, Max=${params.max}`);

      await this.ensureProgramRunning("Object2", PIPES.OBJECT2, path.join(__dirname, "Object2"));
      const dataReadyPromise = this.waitForEvent("pendingDataReady");

      this.log("Надсилання CMD_GENERATE → Object2...");
      await sendPipeMessage(PIPES.OBJECT2, {
        type: "CMD_GENERATE",
        payload: {
          n: params.n,
          min: params.min,
          max: params.max,
          bounds: layout.object2,
        },
      });

      const readyInfo = await dataReadyPromise;
      this.log(`Отримано MSG_DATA_READY від Object2 (згенеровано ${readyInfo.count} чисел, записано в буфер обміну).`);

      await this.ensureProgramRunning("Object3", PIPES.OBJECT3, path.join(__dirname, "Object3"));
      const donePromise = this.waitForEvent("pendingDone");

      this.log("Надсилання CMD_SORT_FROM_CLIPBOARD → Object3...");
      await sendPipeMessage(PIPES.OBJECT3, {
        type: "CMD_SORT_FROM_CLIPBOARD",
        payload: { bounds: layout.object3 },
      });

      const doneInfo = await donePromise;
      this.log(`Отримано MSG_DONE від Object3 (відсортовано ${doneInfo.count} чисел). Роботу завершено.`);

      if (this.mainWindow && !this.mainWindow.isDestroyed()) {
        this.mainWindow.focus();
      }
    } catch (err) {
      this.log(`Помилка взаємодії: ${err.message}`);
    }
  }

  async shutdownWorkers() {
    for (const pipeName of [PIPES.OBJECT2, PIPES.OBJECT3]) {
      try {
        await sendPipeMessage(pipeName, { type: "CMD_QUIT" }, 500);
      } catch {
        // Програма не була запущена або вже закрита
      }
    }
  }

  createWindow() {
    const layout = this.getLayoutBounds();
    this.mainWindow = new BrowserWindow({
      ...layout.lab6,
      title: "Lab6 — Менеджер програмної системи",
      webPreferences: {
        nodeIntegration: true,
        contextIsolation: false,
      },
    });

    this.mainWindow.loadFile(path.join(__dirname, "index.html"));

    const template = [
      {
        label: "Робота",
        submenu: [
          {
            label: "Виконати завдання...",
            click: () => this.executeWorkflow(),
          },
          { type: "separator" },
          {
            label: "Вихід",
            click: () => app.quit(),
          },
        ],
      },
      {
        label: "Довідка",
        submenu: [
          {
            label: "Про програму",
            click: () => {
              dialog.showMessageBox(this.mainWindow, {
                type: "info",
                title: "Про програму",
                message: "Лабораторна робота №6 з ООП",
                detail:
                  "Система з трьох незалежних програм: Lab6, Object2, Object3.\n" +
                  "Варіант 6 (Ж mod 4 = 2): генерація вектора з n дробових чисел (double) у [Min, Max] " +
                  "програмою Object2, передача через буфер обміну та сортування програмою Object3.",
              });
            },
          },
        ],
      },
    ];

    Menu.setApplicationMenu(Menu.buildFromTemplate(template));
  }
}

new Lab6ManagerApp().init();
