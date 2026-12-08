const { ipcRenderer } = require("electron");
const MyEditor = require("./MyEditor");
const Toolbar = require("./Toolbar");
const { SHAPE_CLASSES, getShapeClass } = require("./shapes/registry");

class MainWindowController {
  constructor(canvas, toolbarEl, tooltipEl) {
    this.canvas = canvas;
    this.toolbarEl = toolbarEl;
    // Варіант 6 (парний): динамічне створення об'єкта MyEditor
    this.editor = new MyEditor(canvas);
    this.toolbar = new Toolbar(toolbarEl, tooltipEl, SHAPE_CLASSES, (shapeType) =>
      this.onToolbarSelect(shapeType)
    );
  }

  init() {
    window.addEventListener("resize", () => this.onResize());
    window.addEventListener("beforeunload", () => this.onDestroy());
    this.canvas.addEventListener("mousedown", (event) => this.onMouseDown(event));
    window.addEventListener("mousemove", (event) => this.onMouseMove(event));
    window.addEventListener("mouseup", (event) => this.onMouseUp(event));

    ipcRenderer.on("select-shape", (event, shapeType) =>
      this.onMenuSelectShape(event, shapeType)
    );
    ipcRenderer.on("clear-canvas", () => this.onClearCanvas());

    this.selectShape("point", false);
    this.onResize();
  }

  selectShape(shapeType, notifyMain = true) {
    if (!this.editor) return;
    const ShapeClass = getShapeClass(shapeType);
    if (!ShapeClass) return;

    this.editor.start(ShapeClass);
    this.toolbar.setActive(shapeType);
    document.title = `OOP_lab4 — ${ShapeClass.label}`;

    if (notifyMain) {
      ipcRenderer.send("sync-shape", shapeType);
    }
  }

  onToolbarSelect(shapeType) {
    this.selectShape(shapeType, true);
  }

  onMenuSelectShape(_event, shapeType) {
    this.selectShape(shapeType, false);
  }

  onClearCanvas() {
    if (this.editor) {
      this.editor.clear();
    }
  }

  onResize() {
    if (!this.editor) return;
    const toolbarHeight = this.toolbarEl ? this.toolbarEl.offsetHeight : 0;
    this.canvas.width = window.innerWidth;
    this.canvas.height = Math.max(1, window.innerHeight - toolbarHeight);
    this.editor.onPaint();
  }

  getMousePos(event) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    };
  }

  onMouseDown(event) {
    if (event.button !== 0 || !this.editor) return;
    const { x, y } = this.getMousePos(event);
    this.editor.onLBdown(x, y);
  }

  onMouseMove(event) {
    if (!this.editor || !this.editor.isDrawing) return;
    const { x, y } = this.getMousePos(event);
    this.editor.onMouseMove(x, y);
  }

  onMouseUp(event) {
    if (event.button !== 0 || !this.editor) return;
    const { x, y } = this.getMousePos(event);
    this.editor.onLBup(x, y);
  }

  onDestroy() {
    // Коректне знищення динамічного об'єкта MyEditor
    if (this.editor) {
      this.editor.destroy();
      this.editor = null;
    }
  }
}

const controller = new MainWindowController(
  document.getElementById("canvas"),
  document.getElementById("toolbar"),
  document.getElementById("toolbar-tooltip")
);
controller.init();
