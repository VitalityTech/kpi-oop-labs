const { ipcRenderer } = require("electron");
const ShapeObjectsEditor = require("./ShapeObjectsEditor");
const Toolbar = require("./Toolbar");

const SHAPE_DESCRIPTORS = {
  point: { label: "Крапка", start: (editor) => editor.startPointEditor() },
  line: { label: "Лінія", start: (editor) => editor.startLineEditor() },
  rect: { label: "Прямокутник", start: (editor) => editor.startRectEditor() },
  ellipse: { label: "Еліпс", start: (editor) => editor.startEllipseEditor() },
};

class MainWindowController {
  /**
   * Контролер головного вікна: об'єднує обробники подій полотна, тулбара та IPC як методи класу.
   */
  constructor(canvas, toolbarEl, tooltipEl) {
    this.canvas = canvas;
    this.toolbarEl = toolbarEl;
    this.editor = new ShapeObjectsEditor(canvas);
    this.toolbar = new Toolbar(toolbarEl, tooltipEl, (shapeType) =>
      this.onToolbarSelect(shapeType)
    );
  }

  init() {
    window.addEventListener("resize", () => this.onResize());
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
    const descriptor = SHAPE_DESCRIPTORS[shapeType];
    if (!descriptor) return;

    descriptor.start(this.editor);
    this.toolbar.setActive(shapeType);
    document.title = `OOP_lab3 — ${descriptor.label}`;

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
    this.editor.clear();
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
    if (!this.editor.currentEditor || !this.editor.currentEditor.isDrawing) return;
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
