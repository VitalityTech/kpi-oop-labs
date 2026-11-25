const PointEditor = require("./editors/PointEditor");
const LineEditor = require("./editors/LineEditor");
const RectEditor = require("./editors/RectEditor");
const EllipseEditor = require("./editors/EllipseEditor");

const MAX_SHAPES = 106; 

class ShapeObjectsEditor {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.pcshape = []; 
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
      if (this.pcshape.length < MAX_SHAPES) {
        this.pcshape.push(newShape);
      } else {
        alert(`Досягнуто максимальної кількості об'єктів (${MAX_SHAPES}).`);
      }
    }
    this.onPaint();
  }

  onPaint() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    for (const shape of this.pcshape) {
      shape.show(this.ctx);
    }

    if (this.currentEditor) {
      this.currentEditor.drawRubberTrace(this.ctx);
    }
  }

  clear() {
    this.pcshape = [];
    this.onPaint();
  }
}

module.exports = ShapeObjectsEditor;