const { app, BrowserWindow, Menu, dialog } = require("electron");
const path = require("path");

let mainWindow;

function sendToRenderer(channel, data) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send(channel, data);
  }
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 900,
    height: 650,
    title: "OOP_lab2",
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
    },
  });

  mainWindow.loadFile(path.join(__dirname, "index.html"));

  const template = [
    {
      label: "Файл",
      submenu: [
        {
          label: "Очистити",
          click: () => sendToRenderer("clear-canvas"),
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
      submenu: [
        {
          label: "Крапка",
          type: "radio",
          checked: true,
          click: () => sendToRenderer("select-shape", "point"),
        },
        {
          label: "Лінія",
          type: "radio",
          click: () => sendToRenderer("select-shape", "line"),
        },
        {
          label: "Прямокутник",
          type: "radio",
          click: () => sendToRenderer("select-shape", "rect"),
        },
        {
          label: "Еліпс",
          type: "radio",
          click: () => sendToRenderer("select-shape", "ellipse"),
        },
      ],
    },
    {
      label: "Довідка",
      submenu: [
        {
          label: "Про програму",
          click: () => {
            dialog.showMessageBox(mainWindow, {
              type: "info",
              title: "Про програму",
              message: "Лабораторна робота №2 з ООП",
              detail:
                "Графічний редактор об'єктів.\nВаріант 6 (Ж = 6): динамічний масив (106 об'єктів), синій гумовий слід, жовтий прямокутник, білий еліпс, позначка в меню.",
            });
          },
        },
      ],
    },
  ];

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}

app.whenReady().then(() => {
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});