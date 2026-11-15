const DialogManager = require("./utils");

const FIOT_GROUPS = [
  "ІМ-51",
  "ІМ-52",
  "ІМ-53",
  "ІМ-54",
  "ІП-51",
  "ІП-52",
  "ІО-51",
  "ІО-52",
  "ІК-51",
  "ІС-51",
  "ІТ-51",
];

function buildDialog3Resource() {
  const optionsHtml = FIOT_GROUPS.map(
    (group, idx) => `<option value="${group}"${idx === 3 ? " selected" : ""}>${group}</option>`
  ).join("");

  return `
<!DOCTYPE html>
<html lang="uk">
<head>
    <meta charset="UTF-8">
    <title>Вибір групи ФІОТ (Робота 2)</title>
    <style>
        body {
            font-family: "Segoe UI", Arial, sans-serif;
            padding: 20px 24px;
            text-align: center;
            background-color: #fafafa;
            color: #222;
            user-select: none;
        }
        h3 {
            margin: 6px 0 12px;
            color: #0056b3;
        }
        select {
            width: 240px;
            padding: 6px;
            font-size: 14px;
            border: 1px solid #888;
            border-radius: 4px;
            margin-bottom: 18px;
            background: #fff;
        }
        option {
            padding: 4px 8px;
        }
        .btn-row {
            display: flex;
            justify-content: center;
            gap: 14px;
        }
        button {
            min-width: 105px;
            padding: 8px 16px;
            font-size: 14px;
            cursor: pointer;
            border: 1px solid #888;
            border-radius: 4px;
            background-color: #e9e9e9;
        }
        button.primary {
            background-color: #0056b3;
            color: #fff;
            border-color: #004494;
        }
        button:hover {
            opacity: 0.92;
        }
    </style>
</head>
<body>
    <h3>Список груп факультету (ФІОТ)</h3>
    <select id="groupListBox" size="7">
        ${optionsHtml}
    </select>
    <div class="btn-row">
        <button id="yesBtn" class="primary">Так</button>
        <button id="cancelBtn">Відміна</button>
    </div>
    <script>
        const { ipcRenderer } = require("electron");
        const listBox = document.getElementById("groupListBox");

        document.getElementById("yesBtn").addEventListener("click", () => {
            ipcRenderer.send("dialog3-internal-action", {
                action: "confirm",
                selectedText: listBox.value
            });
        });

        document.getElementById("cancelBtn").addEventListener("click", () => {
            ipcRenderer.send("dialog3-internal-action", {
                action: "cancel"
            });
        });
    </script>
</body>
</html>
`;
}

function handleDialog3Callback(payload, callbacks) {
  DialogManager.closeActiveDialog();
  if (payload && payload.action === "confirm" && typeof callbacks.onSelect === "function") {
    callbacks.onSelect(payload.selectedText);
  } else if (typeof callbacks.onCancel === "function") {
    callbacks.onCancel();
  }
}

class GroupListDialogModule {
  open(parentWindow, callbacks = {}) {
    DialogManager.registerOneTimeChannel("dialog3-internal-action", (payload) => {
      handleDialog3Callback(payload, callbacks);
    });

    DialogManager.createDialogWindow(
      parentWindow,
      { width: 420, height: 340, title: "Робота 2 — Вибір групи ФІОТ" },
      buildDialog3Resource(),
      callbacks.onCancel
    );
  }
}

module.exports = GroupListDialogModule;
