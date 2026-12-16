const { ipcRenderer } = require("electron");

const logBox = document.getElementById("logBox");
const pidLabel = document.getElementById("pidLabel");

pidLabel.textContent = String(process.pid);

ipcRenderer.on("log-message", (_event, text) => {
  const div = document.createElement("div");
  div.className = "log-item";
  const time = new Date().toLocaleTimeString("uk-UA");
  div.textContent = `[${time}] ${text}`;
  logBox.appendChild(div);
  logBox.scrollTop = logBox.scrollHeight;
});

ipcRenderer.on("clear-log", () => {
  logBox.innerHTML = "";
});
