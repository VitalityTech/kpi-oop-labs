const MAX_SHAPES = 107;

class MyEditor {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.pcshape = new Array(MAX_SHAPES).fill(null);
    this.shapeCount = 0;
    this.currentShapeClass = null;
    this.previewShape = null;
    this.isDrawing = false;
    this.x1 = 0;
    this.y1 = 0;
    this.isDestroyed = false;
  }

  start(ShapeClass) {
    if (this.isDestroyed) return;
    this.currentShapeClass = ShapeClass;
    this.isDrawing = false;
    this.previewShape = null;
  }

  onLBdown(x, y) {
    if (this.isDestroyed || !this.currentShapeClass) return;
    this.isDrawing = true;
    this.x1 = x;
    this.y1 = y;
    this.previewShape = new this.currentShapeClass(x, y, x, y);
  }

  onMouseMove(x, y) {
    if (this.isDestroyed || !this.isDrawing || !this.previewShape) return;
    this.previewShape.set(this.x1, this.y1, x, y);
    this.onPaint();
  }

  onLBup(x, y) {
    if (this.isDestroyed || !this.isDrawing || !this.previewShape) return;
    this.isDrawing = false;
    this.previewShape.set(this.x1, this.y1, x, y);

    if (this.shapeCount < MAX_SHAPES) {
      this.pcshape[this.shapeCount] = this.previewShape;
      this.shapeCount += 1;
    } else {
      alert(`Досягнуто максимальної кількості об'єктів (${MAX_SHAPES}).`);
    }

    this.previewShape = null;
    this.onPaint();
  }

  onPaint() {
    if (this.isDestroyed || !this.ctx || !this.canvas) return;
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    for (let i = 0; i < this.shapeCount; i += 1) {
      if (this.pcshape[i]) {
        this.pcshape[i].show(this.ctx);
      }
    }

    if (this.isDrawing && this.previewShape) {
      this.previewShape.drawRubber(this.ctx);
    }
  }

  clear() {
    if (this.isDestroyed) return;
    this.pcshape.fill(null);
    this.shapeCount = 0;
    this.previewShape = null;
    this.isDrawing = false;
    this.onPaint();
  }

  destroy() {
    if (this.isDestroyed) return;
    if (this.pcshape) {
      this.pcshape.fill(null);
    }
    this.pcshape = null;
    this.shapeCount = 0;
    this.currentShapeClass = null;
    this.previewShape = null;
    this.canvas = null;
    this.ctx = null;
    this.isDestroyed = true;
  }
}

module.exports = MyEditor;
