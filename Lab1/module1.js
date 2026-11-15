const DialogManager = require("./utils");

const DIALOG_1_RESOURCE = `
<!DOCTYPE html>
<html lang="uk">
<head>
    <meta charset="UTF-8">
    <title>Діалог 1 (Робота 1)</title>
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
            gap: 14px;
        }
        button {
            min-width: 110px;
            padding: 8px 18px;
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
    <h3>Перше діалогове вікно (Крок 1 із 2)</h3>
    <p>Натисніть «Далі &gt;» для переходу до другого вікна або «Відміна» для виходу.</p>
    <div class="btn-row">
        <button id="nextBtn" class="primary">Далі &gt;</button>
        <button id="cancelBtn">Відміна</button>
    </div>
    <script>
        const { ipcRenderer } = require("electron");
        document.getElementById("nextBtn").addEventListener("click", () => {
            ipcRenderer.send("dialog1-internal-action", "next");
        });
        document.getElementById("cancelBtn").addEventListener("click", () => {
            ipcRenderer.send("dialog1-internal-action", "cancel");
        });
    </script>
</body>
</html>
`;

function handleDialog1Callback(action, callbacks) {
  DialogManager.closeActiveDialog();
  if (action === "next" && typeof callbacks.onNext === "function") {
    callbacks.onNext();
  } else if (typeof callbacks.onCancel === "function") {
    callbacks.onCancel();
  }
}

class FirstDialogModule {
  open(parentWindow, callbacks = {}) {
    DialogManager.registerOneTimeChannel("dialog1-internal-action", (action) => {
      handleDialog1Callback(action, callbacks);
    });

    DialogManager.createDialogWindow(
      parentWindow,
      { width: 420, height: 240, title: "Робота 1 — Вікно діалогу 1" },
      DIALOG_1_RESOURCE,
      callbacks.onCancel
    );
  }
}

module.exports = FirstDialogModule;
