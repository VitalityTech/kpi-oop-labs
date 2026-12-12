const { ipcRenderer } = require("electron");
const MyEditor = require("./MyEditor");
const Toolbar = require("./Toolbar");
const { SHAPE_CLASSES, getShapeClass, resolveShapeClass } = require("./shapes/registry");

class MainWindowController {
  constructor(canvas, toolbarEl, tooltipEl) {
    this.canvas = canvas;
    this.toolbarEl = toolbarEl;
    // Варіант 6 (парний): класичний Singleton MyEditor
    this.editor = MyEditor.getInstance(canvas);
    this.toolbar = new Toolbar(toolbarEl, tooltipEl, SHAPE_CLASSES, (shapeType) =>
      this.onToolbarSelect(shapeType)
    );
  }

  init() {
    this.editor.setOnChange((rows) => {
      ipcRenderer.send("table:rows-updated", rows);
    });

    window.addEventListener("resize", () => this.onResize());
    this.canvas.addEventListener("mousedown", (event) => this.onMouseDown(event));
    window.addEventListener("mousemove", (event) => this.onMouseMove(event));
    window.addEventListener("mouseup", (event) => this.onMouseUp(event));

    ipcRenderer.on("select-shape", (_event, shapeType) => this.onMenuSelectShape(shapeType));
    ipcRenderer.on("clear-canvas", () => this.onClearCanvas());
    ipcRenderer.on("highlight-shape", (_event, index) => this.onHighlightShape(index));
    ipcRenderer.on("delete-shape", (_event, index) => this.onDeleteShape(index));
    ipcRenderer.on("request-csv", () => this.onRequestCsv());
    ipcRenderer.on("load-csv", (_event, csvText) => this.onLoadCsv(csvText));

    this.selectShape("point", false);
    this.onResize();
  }

  selectShape(shapeType, notifyMain = true) {
    const ShapeClass = getShapeClass(shapeType);
    if (!ShapeClass) return;

    this.editor.start(ShapeClass);
    this.toolbar.setActive(shapeType);
    document.title = `OOP_lab5 — ${ShapeClass.label}`;

    if (notifyMain) {
      ipcRenderer.send("sync-shape", shapeType);
    }
  }

  onToolbarSelect(shapeType) {
    this.selectShape(shapeType, true);
  }

  onMenuSelectShape(shapeType) {
    this.selectShape(shapeType, false);
  }

  onClearCanvas() {
    this.editor.clear();
  }

  onHighlightShape(index) {
    this.editor.setSelectedIndex(index);
  }

  onDeleteShape(index) {
    this.editor.removeAt(index);
  }

  onRequestCsv() {
    ipcRenderer.send("response-csv", this.editor.toCSV());
  }

  onLoadCsv(csvText) {
    this.editor.loadFromCSV(csvText, resolveShapeClass);
  }

  onResize() {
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
    if (event.button !== 0) return;
    const { x, y } = this.getMousePos(event);
    this.editor.onLBdown(x, y);
  }

  onMouseMove(event) {
    if (!this.editor.isDrawing) return;
    const { x, y } = this.getMousePos(event);
    this.editor.onMouseMove(x, y);
  }

  onMouseUp(event) {
    if (event.button !== 0) return;
    const { x, y } = this.getMousePos(event);
    this.editor.onLBup(x, y);
  }
}

const controller = new MainWindowController(
  document.getElementById("canvas"),
  document.getElementById("toolbar"),
  document.getElementById("toolbar-tooltip")
);
controller.init();
