const { app, BrowserWindow, Menu, dialog, ipcMain } = require("electron");
const fs = require("fs");
const path = require("path");
const MyTable = require("./my_table");
const { SHAPE_CLASSES, getShapeClass } = require("./shapes/registry");

class Lab5Application {
  constructor() {
    this.mainWindow = null;
    this.appMenu = null;
    this.myTable = null;
  }

  init() {
    ipcMain.on("sync-shape", (_event, shapeType) => this.onSyncShape(shapeType));
    ipcMain.on("table:rows-updated", (_event, rows) => this.onRowsUpdated(rows));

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
    if (this.isQuitting) return;
    const win = this.mainWindow;
    if (!win || win.isDestroyed()) return;

    const wc = win.webContents;
    if (!wc || wc.isDestroyed() || wc.isCrashed()) return;

    try {
      wc.send(channel, data);
    } catch (_) {
      // Ігноруємо гонку під час закриття вікна
    }
  }

  updateWindowTitle(shapeType) {
    const ShapeClass = getShapeClass(shapeType);
    if (ShapeClass && this.mainWindow && !this.mainWindow.isDestroyed()) {
      this.mainWindow.setTitle(`OOP_lab5 — ${ShapeClass.label}`);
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

  onRowsUpdated(rows) {
    if (this.myTable) {
      this.myTable.setRows(rows);
    }
  }

  onToggleTable() {
    if (!this.myTable) return;
    this.myTable.toggle();
    this.syncTableMenuState();
  }

  syncTableMenuState() {
    if (!this.appMenu || !this.myTable) return;
    const item = this.appMenu.getMenuItemById("toggle-table");
    if (item) {
      item.checked = this.myTable.isOpen();
    }
  }

  async onSaveCSV() {
    const { canceled, filePath } = await dialog.showSaveDialog(this.mainWindow, {
      title: "Зберегти множину об'єктів у CSV",
      defaultPath: "objects.csv",
      filters: [{ name: "CSV файли", extensions: ["csv"] }],
    });
    if (canceled || !filePath) return;

    ipcMain.once("response-csv", (_event, csvText) => {
      fs.writeFileSync(filePath, "\uFEFF" + csvText, "utf8");
    });
    this.sendToRenderer("request-csv");
  }

  async onOpenCSV() {
    const { canceled, filePaths } = await dialog.showOpenDialog(this.mainWindow, {
      title: "Відкрити файл множини об'єктів",
      filters: [{ name: "CSV файли", extensions: ["csv"] }],
      properties: ["openFile"],
    });
    if (canceled || !filePaths || filePaths.length === 0) return;

    const csvText = fs.readFileSync(filePaths[0], "utf8").replace(/^\uFEFF/, "");
    this.sendToRenderer("load-csv", csvText);
  }

  onClear() {
    this.sendToRenderer("clear-canvas");
  }

  onAbout() {
    dialog.showMessageBox(this.mainWindow, {
      type: "info",
      title: "Про програму",
      message: "Лабораторна робота №5 з ООП",
      detail:
        "Багатовіконний графічний редактор об'єктів.\n" +
        "Варіант 6 (парний): класичний Singleton MyEditor, " +
        "немодальне вікно таблиці MyTable (патерн Observer/Listener без зайвих залежностей), " +
        "експорт та імпорт CSV, виділення і видалення об'єктів із таблиці.",
    });
  }

  createWindow() {
    this.mainWindow = new BrowserWindow({
      width: 960,
      height: 680,
      title: "OOP_lab5 — Точка",
      webPreferences: {
        nodeIntegration: true,
        contextIsolation: false,
      },
    });

    this.mainWindow.loadFile(path.join(__dirname, "index.html"));

    // Ініціалізуємо немодальну таблицю та підписуємося на події через Observer
    this.myTable = new MyTable(this.mainWindow);
    this.myTable.on("select", (index) => {
      this.sendToRenderer("highlight-shape", index);
    });
    this.myTable.on("delete", (index) => {
      this.sendToRenderer("delete-shape", index);
    });
    this.myTable.on("closed", () => {
      this.syncTableMenuState();
    });

    const template = [
      {
        label: "Файл",
        submenu: [
          {
            label: "Відкрити CSV...",
            click: () => this.onOpenCSV(),
          },
          {
            label: "Зберегти CSV...",
            click: () => this.onSaveCSV(),
          },
          { type: "separator" },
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
        label: "Таблиця",
        submenu: [
          {
            id: "toggle-table",
            label: "Вікно таблиці",
            type: "checkbox",
            checked: false,
            click: () => this.onToggleTable(),
          },
        ],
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

const lab5App = new Lab5Application();
lab5App.init();
