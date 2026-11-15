const DialogManager = require("./utils");

const DIALOG_2_RESOURCE = `
<!DOCTYPE html>
<html lang="uk">
<head>
    <meta charset="UTF-8">
    <title>Діалог 2 (Робота 1)</title>
    <style>
        body {
            font-family: "Segoe UI", Arial, sans-serif;
            padding: 24px;
            text-align: center;
            background-color: #fafafa;
            color: #222;
            user-select: none;
        }
        h3 {
            margin-top: 10px;
            color: #0056b3;
        }
        p {
            margin: 18px 0 28px;
            font-size: 14px;
            color: #444;
        }
        .btn-row {
            display: flex;
            justify-content: center;
            gap: 10px;
        }
        button {
            min-width: 95px;
            padding: 8px 14px;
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
    <h3>Друге діалогове вікно (Крок 2 із 2)</h3>
    <p>Оберіть дію: повернутися до першого вікна, підтвердити або скасувати.</p>
    <div class="btn-row">
        <button id="backBtn">&lt; Назад</button>
        <button id="yesBtn" class="primary">Так</button>
        <button id="cancelBtn">Відміна</button>
    </div>
    <script>
        const { ipcRenderer } = require("electron");
        document.getElementById("backBtn").addEventListener("click", () => {
            ipcRenderer.send("dialog2-internal-action", "back");
        });
        document.getElementById("yesBtn").addEventListener("click", () => {
            ipcRenderer.send("dialog2-internal-action", "yes");
        });
        document.getElementById("cancelBtn").addEventListener("click", () => {
            ipcRenderer.send("dialog2-internal-action", "cancel");
        });
    </script>
</body>
</html>
`;

function handleDialog2Callback(action, callbacks) {
  DialogManager.closeActiveDialog();
  if (action === "back" && typeof callbacks.onBack === "function") {
    callbacks.onBack();
  } else if (action === "yes" && typeof callbacks.onConfirm === "function") {
    callbacks.onConfirm();
  } else if (typeof callbacks.onCancel === "function") {
    callbacks.onCancel();
  }
}

class SecondDialogModule {
  open(parentWindow, callbacks = {}) {
    DialogManager.registerOneTimeChannel("dialog2-internal-action", (action) => {
      handleDialog2Callback(action, callbacks);
    });

    DialogManager.createDialogWindow(
      parentWindow,
      { width: 420, height: 240, title: "Робота 1 — Вікно діалогу 2" },
      DIALOG_2_RESOURCE,
      callbacks.onCancel
    );
  }
}

module.exports = SecondDialogModule;
