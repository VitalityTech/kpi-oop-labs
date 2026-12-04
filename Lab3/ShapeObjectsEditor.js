const PointEditor = require("./editors/PointEditor");
const LineEditor = require("./editors/LineEditor");
const RectEditor = require("./editors/RectEditor");
const EllipseEditor = require("./editors/EllipseEditor");

const MAX_SHAPES = 107; // N = Ж + 100 = 7 + 100, статичний масив (7 mod 3 = 1)

class ShapeObjectsEditor {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.pcshape = new Array(MAX_SHAPES).fill(null);
    this.shapeCount = 0;
    this.currentEditor = null;
  }

  startPointEditor() {
    this.currentEditor = new PointEditor();
  }

  startLineEditor() {
    this.currentEditor = new LineEditor();
  }

  startRectEditor() {
    this.currentEditor = new RectEditor();
  }

  startEllipseEditor() {
    this.currentEditor = new EllipseEditor();
  }

  onLBdown(x, y) {
    if (this.currentEditor) {
      this.currentEditor.onLBdown(x, y);
    }
  }

  onMouseMove(x, y) {
    if (this.currentEditor && this.currentEditor.isDrawing) {
      this.currentEditor.onMouseMove(x, y);
      this.onPaint();
    }
  }

  onLBup(x, y) {
    if (!this.currentEditor) return;

    const newShape = this.currentEditor.onLBup(x, y);
    if (newShape) {
      if (this.shapeCount < MAX_SHAPES) {
        this.pcshape[this.shapeCount] = newShape;
        this.shapeCount += 1;
      } else {
        alert(`Досягнуто максимальної кількості об'єктів (${MAX_SHAPES}).`);
      }
    }
    this.onPaint();
  }

  onPaint() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    for (let i = 0; i < this.shapeCount; i += 1) {
      if (this.pcshape[i]) {
        this.pcshape[i].show(this.ctx);
      }
    }

    if (this.currentEditor) {
      this.currentEditor.drawRubberTrace(this.ctx);
    }
  }

  clear() {
    this.pcshape.fill(null);
    this.shapeCount = 0;
    this.onPaint();
  }
}

module.exports = ShapeObjectsEditor;
