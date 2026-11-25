const { ipcRenderer } = require("electron");
const ShapeObjectsEditor = require("./ShapeObjectsEditor");

const canvas = document.getElementById("canvas");
const editor = new ShapeObjectsEditor(canvas);


editor.startPointEditor();

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  editor.onPaint();
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();

function getMousePos(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: event.clientX - rect.left,
    y: event.clientY - rect.top,
  };
}

canvas.addEventListener("mousedown", (event) => {
  if (event.button !== 0) return; 
  const { x, y } = getMousePos(event);
  editor.onLBdown(x, y);
});

window.addEventListener("mousemove", (event) => {
  const { x, y } = getMousePos(event);
  editor.onMouseMove(x, y);
});

window.addEventListener("mouseup", (event) => {
  if (event.button !== 0) return;
  const { x, y } = getMousePos(event);
  editor.onLBup(x, y);
});

ipcRenderer.on("select-shape", (event, shapeType) => {
  switch (shapeType) {
    case "point":
      editor.startPointEditor();
      break;
    case "line":
      editor.startLineEditor();
      break;
    case "rect":
      editor.startRectEditor();
      break;
    case "ellipse":
      editor.startEllipseEditor();
      break;
  }
});

ipcRenderer.on("clear-canvas", () => {
  editor.clear();
});