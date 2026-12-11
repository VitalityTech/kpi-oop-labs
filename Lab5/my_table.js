const { BrowserWindow, ipcMain } = require("electron");

function buildTableHtml() {
  return `<!DOCTYPE html>
<html lang="uk">
<head>
  <meta charset="UTF-8" />
  <title>Таблиця об'єктів</title>
  <style>
    * { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      width: 100%;
      height: 100%;
      font-family: "Segoe UI", Tahoma, sans-serif;
      font-size: 13px;
      background: #fafafa;
      color: #222;
      display: flex;
      flex-direction: column;
      user-select: none;
    }
    .toolbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 8px 12px;
      background: #f0f0f0;
      border-bottom: 1px solid #d0d0d0;
      gap: 8px;
    }
    .count {
      font-weight: 600;
      color: #333;
    }
    .actions {
      display: flex;
      gap: 6px;
    }
    button {
      padding: 5px 10px;
      border: 1px solid #bbb;
      border-radius: 3px;
      background: #fff;
      cursor: pointer;
      font-size: 12px;
    }
    button:hover:not(:disabled) {
      background: #e8f0fe;
      border-color: #4d90fe;
    }
    button:disabled {
      opacity: 0.5;
      cursor: default;
    }
    button.danger:not(:disabled) {
      color: #b00020;
      border-color: #e09ea6;
    }
    button.danger:hover:not(:disabled) {
      background: #fdecea;
      border-color: #b00020;
    }
    .table-wrap {
      flex: 1;
      overflow-y: auto;
      background: #fff;
    }
    table {
      width: 100%;
      border-collapse: collapse;
    }
    th, td {
      padding: 6px 10px;
      border-bottom: 1px solid #e5e5e5;
      text-align: left;
    }
    th {
      position: sticky;
      top: 0;
      background: #f5f5f5;
      border-bottom: 1px solid #ccc;
      font-weight: 600;
    }
    td.num, th.num {
      text-align: right;
      font-family: "Consolas", monospace;
    }
    tbody tr {
      cursor: pointer;
    }
    tbody tr:hover {
      background: #f1f7ff;
    }
    tbody tr.selected {
      background: #cfe2ff;
      font-weight: 600;
    }
    .empty {
      padding: 24px;
      text-align: center;
      color: #777;
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <span class="count" id="countLabel">Об'єктів: 0</span>
    <div class="actions">
      <button type="button" id="deselectBtn" disabled>Зняти виділення</button>
      <button type="button" id="deleteBtn" class="danger" disabled>Вилучити вибраний</button>
    </div>
  </div>
  <div class="table-wrap">
    <table>
      <thead>
        <tr>
          <th class="num">#</th>
          <th>Назва</th>
          <th class="num">x1</th>
          <th class="num">y1</th>
          <th class="num">x2</th>
          <th class="num">y2</th>
        </tr>
      </thead>
      <tbody id="tableBody"></tbody>
    </table>
    <div id="emptyState" class="empty">Намалюйте фігури у головному вікні або відкрийте CSV-файл.</div>
  </div>
  <script>
    const { ipcRenderer } = require("electron");
    const tbody = document.getElementById("tableBody");
    const countLabel = document.getElementById("countLabel");
    const emptyState = document.getElementById("emptyState");
    const deleteBtn = document.getElementById("deleteBtn");
    const deselectBtn = document.getElementById("deselectBtn");

    let currentRows = [];
    let selectedIndex = -1;

    function updateButtons() {
      const hasSel = selectedIndex >= 0 && selectedIndex < currentRows.length;
      deleteBtn.disabled = !hasSel;
      deselectBtn.disabled = !hasSel;
    }

    function render() {
      tbody.innerHTML = "";
      countLabel.textContent = "Об'єктів: " + currentRows.length;
      emptyState.style.display = currentRows.length === 0 ? "block" : "none";

      currentRows.forEach((row, idx) => {
        const tr = document.createElement("tr");
        if (idx === selectedIndex) {
          tr.classList.add("selected");
        }
        tr.innerHTML =
          '<td class="num">' + (idx + 1) + '</td>' +
          '<td>' + row.name + '</td>' +
          '<td class="num">' + row.x1 + '</td>' +
          '<td class="num">' + row.y1 + '</td>' +
          '<td class="num">' + row.x2 + '</td>' +
          '<td class="num">' + row.y2 + '</td>';

        tr.addEventListener("click", () => {
          selectedIndex = selectedIndex === idx ? -1 : idx;
          render();
          ipcRenderer.send("my-table:select", selectedIndex);
        });
        tbody.appendChild(tr);
      });
      updateButtons();
    }

    deleteBtn.addEventListener("click", () => {
      if (selectedIndex >= 0) {
        ipcRenderer.send("my-table:delete", selectedIndex);
        selectedIndex = -1;
      }
    });

    deselectBtn.addEventListener("click", () => {
      selectedIndex = -1;
      render();
      ipcRenderer.send("my-table:select", -1);
    });

    window.addEventListener("keydown", (e) => {
      if (e.key === "Delete" && selectedIndex >= 0) {
        ipcRenderer.send("my-table:delete", selectedIndex);
        selectedIndex = -1;
      }
    });

    ipcRenderer.on("my-table:set-rows", (_event, rows) => {
      currentRows = Array.isArray(rows) ? rows : [];
      if (selectedIndex >= currentRows.length) {
        selectedIndex = -1;
      }
      render();
    });
  </script>
</body>
</html>`;
}

/**
 * Немодальне вікно таблиці графічних об'єктів.
 * Реалізує патерн Observer/Listener без жодних залежностей від інших модулів проєкту.
 */
class MyTable {
  constructor(parentWindow) {
    this.parentWindow = parentWindow;
    this.window = null;
    this.rows = [];
    this.listeners = new Map();

    this.onRowSelectIpc = (_event, index) => this.notify("select", index);
    this.onRowDeleteIpc = (_event, index) => this.notify("delete", index);

    ipcMain.on("my-table:select", this.onRowSelectIpc);
    ipcMain.on("my-table:delete", this.onRowDeleteIpc);

    if (this.parentWindow) {
      this.parentWindow.on("closed", () => this.dispose());
    }
  }

  on(eventName, callback) {
    if (typeof callback !== "function") return;
    if (!this.listeners.has(eventName)) {
      this.listeners.set(eventName, []);
    }
    this.listeners.get(eventName).push(callback);
  }

  notify(eventName, payload) {
    const handlers = this.listeners.get(eventName);
    if (!handlers) return;
    for (const handler of handlers) {
      handler(payload);
    }
  }

  isOpen() {
    return Boolean(this.window && !this.window.isDestroyed());
  }

  open() {
    if (this.isOpen()) {
      this.window.focus();
      return;
    }

    this.window = new BrowserWindow({
      width: 540,
      height: 440,
      title: "Таблиця об'єктів",
      parent: this.parentWindow || undefined,
      modal: false,
      minimizable: false,
      autoHideMenuBar: true,
      webPreferences: {
        nodeIntegration: true,
        contextIsolation: false,
      },
    });

    this.window.on("closed", () => {
      this.window = null;
      this.notify("select", -1);
      this.notify("closed");
    });

    this.window.webContents.once("did-finish-load", () => {
      this.pushRows();
    });

    const encodedHtml = encodeURIComponent(buildTableHtml());
    this.window.loadURL(`data:text/html;charset=utf-8,${encodedHtml}`);
  }

  close() {
    if (this.isOpen()) {
      this.window.close();
    }
  }

  toggle() {
    if (this.isOpen()) {
      this.close();
    } else {
      this.open();
    }
  }

  setRows(rows) {
    this.rows = Array.isArray(rows) ? rows : [];
    this.pushRows();
  }

  pushRows() {
    if (this.isOpen()) {
      this.window.webContents.send("my-table:set-rows", this.rows);
    }
  }

  dispose() {
    this.close();
    ipcMain.removeListener("my-table:select", this.onRowSelectIpc);
    ipcMain.removeListener("my-table:delete", this.onRowDeleteIpc);
    this.listeners.clear();
  }
}

module.exports = MyTable;
