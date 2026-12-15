const { ipcRenderer } = require("electron");

const gridWrap = document.getElementById("gridWrap");
const metaLabel = document.getElementById("metaLabel");

function renderMatrix(numbers) {
  gridWrap.innerHTML = "";
  if (!numbers || numbers.length === 0) {
    gridWrap.innerHTML = '<div class="empty">Буфер обміну не містить чисел.</div>';
    return;
  }

  const cols = Math.min(6, Math.max(2, Math.ceil(Math.sqrt(numbers.length))));
  const table = document.createElement("table");

  for (let i = 0; i < numbers.length; i += cols) {
    const tr = document.createElement("tr");
    for (let c = 0; c < cols; c += 1) {
      const td = document.createElement("td");
      const idx = i + c;
      td.textContent = idx < numbers.length ? numbers[idx].toFixed(2) : "";
      tr.appendChild(td);
    }
    table.appendChild(tr);
  }

  gridWrap.appendChild(table);
}

ipcRenderer.on("display-sorted", (_event, payload) => {
  const { numbers, pid } = payload;
  metaLabel.textContent = `PID: ${pid} | Зчитано і відсортовано: ${numbers.length} чисел`;
  renderMatrix(numbers);
});
