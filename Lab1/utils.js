const { BrowserWindow, ipcMain } = require("electron");

let activeDialogWindow = null;

class DialogManager {
  static closeActiveDialog() {
    if (activeDialogWindow && !activeDialogWindow.isDestroyed()) {
      const parent = activeDialogWindow.getParentWindow();
      activeDialogWindow.removeAllListeners("closed");
      activeDialogWindow.close();
      if (parent && !parent.isDestroyed()) {
        parent.focus();
      }
    }
    activeDialogWindow = null;
  }

  static createDialogWindow(parentWindow, options, htmlContent, onClosedByUser) {
    DialogManager.closeActiveDialog();

    const win = new BrowserWindow({
      width: options.width || 420,
      height: options.height || 300,
      parent: parentWindow,
      modal: false,
      resizable: false,
      minimizable: false,
      maximizable: false,
      autoHideMenuBar: true,
      title: options.title || "Діалог",
      webPreferences: {
        nodeIntegration: true,
        contextIsolation: false,
      },
    });

    activeDialogWindow = win;

    win.on("closed", () => {
      if (activeDialogWindow === win) {
        activeDialogWindow = null;
        if (parentWindow && !parentWindow.isDestroyed()) {
          parentWindow.focus();
        }
        if (typeof onClosedByUser === "function") {
          onClosedByUser();
        }
      }
    });

    const encodedHtml = encodeURIComponent(htmlContent);
    win.loadURL(`data:text/html;charset=utf-8,${encodedHtml}`);

    return win;
  }

  static registerOneTimeChannel(channelName, handler) {
    ipcMain.removeAllListeners(channelName);
    ipcMain.once(channelName, (event, payload) => {
      handler(payload);
    });
  }
}

module.exports = DialogManager;
