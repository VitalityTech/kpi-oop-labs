const { BrowserWindow, ipcMain } = require("electron");

function buildParamsDialogHtml(defaults) {
  return `<!DOCTYPE html>
<html lang="uk">
<head>
  <meta charset="UTF-8" />
  <title>Введення параметрів</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 18px 20px;
      font-family: "Segoe UI", Tahoma, sans-serif;
      font-size: 13px;
      background: #f8fafc;
      color: #1e293b;
      user-select: none;
    }
    h3 {
      margin: 0 0 14px 0;
      font-size: 15px;
      color: #0f172a;
    }
    .field {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 10px;
    }
    label {
      font-weight: 500;
    }
    input {
      width: 140px;
      padding: 5px 8px;
      border: 1px solid #cbd5e1;
      border-radius: 4px;
      font-size: 13px;
    }
    .err {
      color: #b91c1c;
      font-size: 12px;
      min-height: 18px;
      margin: 4px 0 10px 0;
    }
    .actions {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
    }
    button {
      padding: 6px 14px;
      border: 1px solid #94a3b8;
      border-radius: 4px;
      background: #fff;
      cursor: pointer;
      font-size: 13px;
    }
    button.primary {
      background: #2563eb;
      color: #fff;
      border-color: #1d4ed8;
    }
  </style>
</head>
<body>
  <h3>Параметри вектора (варіант 2: n, Min, Max)</h3>
  <div class="field">
    <label for="nInput">Кількість елементів (n):</label>
    <input id="nInput" type="number" min="1" max="200" step="1" value="${defaults.n}" />
  </div>
  <div class="field">
    <label for="minInput">Мінімум (Min):</label>
    <input id="minInput" type="number" step="any" value="${defaults.min}" />
  </div>
  <div class="field">
    <label for="maxInput">Максимум (Max):</label>
    <input id="maxInput" type="number" step="any" value="${defaults.max}" />
  </div>
  <div class="err" id="errBox"></div>
  <div class="actions">
    <button type="button" class="primary" id="okBtn">Так</button>
    <button type="button" id="cancelBtn">Відміна</button>
  </div>
  <script>
    const { ipcRenderer } = require("electron");
    const nInput = document.getElementById("nInput");
    const minInput = document.getElementById("minInput");
    const maxInput = document.getElementById("maxInput");
    const errBox = document.getElementById("errBox");

    function submit() {
      const n = parseInt(nInput.value, 10);
      const min = parseFloat(minInput.value);
      const max = parseFloat(maxInput.value);

      if (!Number.isInteger(n) || n < 1 || n > 200) {
        errBox.textContent = "n має бути цілим числом від 1 до 200.";
        return;
      }
      if (Number.isNaN(min) || Number.isNaN(max) || min >= max) {
        errBox.textContent = "Min повинен бути меншим за Max.";
        return;
      }
      ipcRenderer.send("lab6:params-result", { confirmed: true, n, min, max });
    }

    document.getElementById("okBtn").addEventListener("click", submit);
    document.getElementById("cancelBtn").addEventListener("click", () => {
      ipcRenderer.send("lab6:params-result", { confirmed: false });
    });
    window.addEventListener("keydown", (e) => {
      if (e.key === "Enter") submit();
      if (e.key === "Escape") ipcRenderer.send("lab6:params-result", { confirmed: false });
    });
  </script>
</body>
</html>`;
}

function openParamsDialog(parentWindow, defaults = { n: 24, min: -50, max: 50 }) {
  return new Promise((resolve) => {
    let resolved = false;
    const win = new BrowserWindow({
      width: 380,
      height: 255,
      title: "Параметри завдання",
      parent: parentWindow,
      modal: true,
      resizable: false,
      minimizable: false,
      maximizable: false,
      autoHideMenuBar: true,
      webPreferences: {
        nodeIntegration: true,
        contextIsolation: false,
      },
    });

    const onResult = (_event, result) => {
      if (resolved) return;
      resolved = true;
      if (!win.isDestroyed()) win.close();
      resolve(result);
    };

    ipcMain.once("lab6:params-result", onResult);

    win.on("closed", () => {
      ipcMain.removeListener("lab6:params-result", onResult);
      if (!resolved) {
        resolved = true;
        resolve({ confirmed: false });
      }
    });

    win.loadURL("data:text/html;charset=utf-8," + encodeURIComponent(buildParamsDialogHtml(defaults)));
  });
}

module.exports = { openParamsDialog };
