class Shape {
  constructor(x1 = 0, y1 = 0, x2 = 0, y2 = 0) {
    if (new.target === Shape) {
      throw new Error("Неможливо створити екземпляр абстрактного класу Shape.");
    }
    this.xs1 = x1;
    this.ys1 = y1;
    this.xs2 = x2;
    this.ys2 = y2;
  }

  set(x1, y1, x2, y2) {
    this.xs1 = x1;
    this.ys1 = y1;
    this.xs2 = x2;
    this.ys2 = y2;
  }

  toRecord() {
    return {
      name: this.constructor.label,
      type: this.constructor.shapeType,
      x1: Math.round(this.xs1),
      y1: Math.round(this.ys1),
      x2: Math.round(this.xs2),
      y2: Math.round(this.ys2),
    };
  }

  getHighlightBox() {
    const left = Math.min(this.xs1, this.xs2);
    const top = Math.min(this.ys1, this.ys2);
    const width = Math.abs(this.xs2 - this.xs1);
    const height = Math.abs(this.ys2 - this.ys1);
    return { x: left - 5, y: top - 5, width: width + 10, height: height + 10 };
  }

  drawRubber(ctx) {
    ctx.save();
    ctx.strokeStyle = "black";
    ctx.lineWidth = 1;
    ctx.setLineDash([6, 4]);
    this.showRubber(ctx);
    ctx.restore();
  }

  drawHighlight(ctx) {
    const { x, y, width, height } = this.getHighlightBox();
    ctx.save();
    ctx.strokeStyle = "#e63946";
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 3]);
    ctx.strokeRect(x, y, width, height);

    ctx.fillStyle = "#e63946";
    ctx.setLineDash([]);
    const size = 6;
    const corners = [
      [x, y],
      [x + width, y],
      [x + width, y + height],
      [x, y + height],
    ];
    for (const [cx, cy] of corners) {
      ctx.fillRect(cx - size / 2, cy - size / 2, size, size);
    }
    ctx.restore();
  }

  show(ctx) {
    throw new Error("Метод show(ctx) повинен бути реалізований у класі-нащадку.");
  }

  showRubber(ctx) {
    throw new Error("Метод showRubber(ctx) повинен бути реалізований у класі-нащадку.");
  }
}

module.exports = Shape;
