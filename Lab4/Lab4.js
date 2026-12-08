const { app, BrowserWindow, Menu, dialog, ipcMain } = require("electron");
const path = require("path");
const { SHAPE_CLASSES, getShapeClass } = require("./shapes/registry");

class Lab4Application {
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
    const ShapeClass = getShapeClass(shapeType);
    if (ShapeClass && this.mainWindow && !this.mainWindow.isDestroyed()) {
      this.mainWindow.setTitle(`OOP_lab4 — ${ShapeClass.label}`);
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
      message: "Лабораторна робота №4 з ООП",
      detail:
        "Удосконалений графічний редактор об'єктів (6 типів форм).\n" +
        "Варіант 6 (парний): динамічний об'єкт класу MyEditor, " +
        "пунктирний «гумовий» слід, нові фігури LineOOShape та CubeShape " +
        "із викликами методів show() базових класів.",
    });
  }

  createWindow() {
    this.mainWindow = new BrowserWindow({
      width: 960,
      height: 680,
      title: "OOP_lab4 — Крапка",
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
        submenu: SHAPE_CLASSES.map((cls) => ({
          id: cls.shapeType,
          label: cls.label,
          type: "radio",
          checked: cls.shapeType === "point",
          click: () => this.onMenuSelectShape(cls.shapeType),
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

const lab4App = new Lab4Application();
lab4App.init();
