const { ipcRenderer } = require("electron");

ipcRenderer.on("update-output", (event, text) => {
  const outputEl = document.getElementById("output");
  if (outputEl) {
    outputEl.innerText = text;
  }
});
