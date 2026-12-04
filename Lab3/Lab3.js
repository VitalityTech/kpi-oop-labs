const { app, BrowserWindow, Menu, dialog, ipcMain } = require("electron");
const path = require("path");

const SHAPE_ITEMS = [
  { type: "point", label: "Крапка" },
  { type: "line", label: "Лінія" },
  { type: "rect", label: "Прямокутник" },
  { type: "ellipse", label: "Еліпс" },
];

const SHAPE_LABELS = Object.fromEntries(
  SHAPE_ITEMS.map((item) => [item.type, item.label])
);

class Lab3Application {
  constructor() {
    this.mainWindow = null;
    this.appMenu = null;
  }

  init() {
    ipcMain.on("sync-shape", (_event, shapeType) => this.onSyncShape(shapeType));

    app.whenReady().then(() => {
      this.createWindow();

      app.on("activate", () => {
        if (BrowserWindow.getAllWindows().length === 0) {
          this.createWindow();
        }
      });
    });

    app.on("window-all-closed", () => {
      if (process.platform !== "darwin") {
        app.quit();
      }
    });
  }

  sendToRenderer(channel, data) {
    if (this.mainWindow && !this.mainWindow.isDestroyed()) {
      this.mainWindow.webContents.send(channel, data);
    }
  }

  updateWindowTitle(shapeType) {
    const label = SHAPE_LABELS[shapeType];
    if (label && this.mainWindow && !this.mainWindow.isDestroyed()) {
      this.mainWindow.setTitle(`OOP_lab3 — ${label}`);
    }
  }

  onMenuSelectShape(shapeType) {
    this.updateWindowTitle(shapeType);
    this.sendToRenderer("select-shape", shapeType);
  }

  onSyncShape(shapeType) {
    if (this.appMenu) {
      const menuItem = this.appMenu.getMenuItemById(shapeType);
      if (menuItem) {
        menuItem.checked = true;
      }
    }
    this.updateWindowTitle(shapeType);
  }

  onClear() {
    this.sendToRenderer("clear-canvas");
  }

  onAbout() {
    dialog.showMessageBox(this.mainWindow, {
      type: "info",
      title: "Про програму",
      message: "Лабораторна робота №3 з ООП",
      detail:
        "Графічний редактор об'єктів з панеллю інструментів (Toolbar).\n" +
        "Варіант 6 (Ж = Ж_лаб2 + 1 = 7): статичний масив (107 об'єктів), " +
        "чорний пунктирний гумовий слід, прямокутник від центру зі світло-зеленою заливкою, " +
        "еліпс по кутах без заповнення, позначка типу в заголовку вікна.",
    });
  }

  createWindow() {
    this.mainWindow = new BrowserWindow({
      width: 900,
      height: 650,
      title: "OOP_lab3 — Крапка",
      webPreferences: {
        nodeIntegration: true,
        contextIsolation: false,
      },
    });

    this.mainWindow.loadFile(path.join(__dirname, "index.html"));

    const template = [
      {
        label: "Файл",
        submenu: [
          {
            label: "Очистити",
            click: () => this.onClear(),
          },
          { type: "separator" },
          {
            label: "Вихід",
            click: () => app.quit(),
          },
        ],
      },
      {
        label: "Об’єкти",
        submenu: SHAPE_ITEMS.map((item) => ({
          id: item.type,
          label: item.label,
          type: "radio",
          checked: item.type === "point",
          click: () => this.onMenuSelectShape(item.type),
        })),
      },
      {
        label: "Довідка",
        submenu: [
          {
            label: "Про програму",
            click: () => this.onAbout(),
          },
        ],
      },
    ];

    this.appMenu = Menu.buildFromTemplate(template);
    Menu.setApplicationMenu(this.appMenu);
  }
}

const lab3App = new Lab3Application();
lab3App.init();
