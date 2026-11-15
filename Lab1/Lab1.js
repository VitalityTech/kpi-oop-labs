const { app, BrowserWindow, Menu, dialog } = require("electron");
const path = require("path");
const FirstDialogModule = require("./module1");
const SecondDialogModule = require("./module2");
const GroupListDialogModule = require("./module3");

app.commandLine.appendSwitch("mute-audio");

let mainWindow;

function sendOutputToMain(text) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send("update-output", text);
  }
}

function runWork1() {
  const firstDialog = new FirstDialogModule();
  const secondDialog = new SecondDialogModule();

  const openStep1 = () => {
    sendOutputToMain("Робота1: відкрито перше діалогове вікно.");
    firstDialog.open(mainWindow, {
      onNext: () => openStep2(),
      onCancel: () => sendOutputToMain("Робота1: скасовано користувачем у першому вікні."),
    });
  };

  const openStep2 = () => {
    sendOutputToMain("Робота1: перехід до другого діалогового вікна.");
    secondDialog.open(mainWindow, {
      onBack: () => openStep1(),
      onConfirm: () => sendOutputToMain("Робота1 успішно виконана: натиснуто [Так] у другому вікні діалогу."),
      onCancel: () => sendOutputToMain("Робота1: скасовано користувачем у другому вікні."),
    });
  };

  openStep1();
}

function runWork2() {
  const groupDialog = new GroupListDialogModule();
  sendOutputToMain("Робота2: відкрито вікно вибору групи факультету (List Box).");

  groupDialog.open(mainWindow, {
    onSelect: (selectedGroup) => {
      sendOutputToMain(`Вибрана група: ${selectedGroup}`);
    },
    onCancel: () => {
      sendOutputToMain("Робота2: вибір групи скасовано.");
    },
  });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 800,
    height: 600,
    title: "Лабораторна робота №1 — Варіант 6",
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
    },
  });

  mainWindow.loadFile(path.join(__dirname, "index.html"));

  const template = [
    {
      label: "Робота1",
      click: () => runWork1(),
    },
    {
      label: "Робота2",
      click: () => runWork2(),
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
              message: "Лабораторна робота №1 з ООП",
              detail: "Варіант 6 (Ж = 6, В1 = 2, В2 = 3): Модульний проєкт із 3 незалежними модулями діалогових вікон.",
            });
          },
        },
        { type: "separator" },
        {
          label: "Вихід",
          click: () => app.quit(),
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
