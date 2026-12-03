class ShapeEditor {
  constructor() {
    if (new.target === ShapeEditor) {
      throw new Error("Неможливо створити екземпляр абстрактного класу ShapeEditor.");
    }
    this.isDrawing = false;
    this.x1 = 0;
    this.y1 = 0;
    this.x2 = 0;
    this.y2 = 0;
  }

  onLBdown(x, y) {
    this.isDrawing = true;
    this.x1 = x;
    this.y1 = y;
    this.x2 = x;
    this.y2 = y;
  }

  onMouseMove(x, y) {
    if (!this.isDrawing) return;
    this.x2 = x;
    this.y2 = y;
  }

  onLBup(x, y) {
    if (!this.isDrawing) return null;
    this.isDrawing = false;
    this.x2 = x;
    this.y2 = y;
    return this.createShape();
  }

  drawRubberTrace(ctx) {
    if (!this.isDrawing) return;
    ctx.save();
    ctx.strokeStyle = "black";
    ctx.lineWidth = 1;
    ctx.setLineDash([6, 4]);
    this.showRubber(ctx);
    ctx.restore();
  }

  showRubber(ctx) {
    throw new Error("Метод showRubber(ctx) повинен бути реалізований у класі-нащадку.");
  }

  createShape() {
    throw new Error("Метод createShape() повинен бути реалізований у класі-нащадку.");
  }
}

module.exports = ShapeEditor;
