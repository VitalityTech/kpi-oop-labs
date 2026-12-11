const Shape = require("./Shape");

class RectShape extends Shape {
  static shapeType = "rect";
  static label = "Прямокутник";
  static icon = "./icons/rect.svg";

  constructor(x1 = 0, y1 = 0, x2 = 0, y2 = 0, fillColor = "lightgreen") {
    super(x1, y1, x2, y2);
    this.fillColor = fillColor;
  }

  getBounds() {
    const halfWidth = Math.abs(this.xs2 - this.xs1);
    const halfHeight = Math.abs(this.ys2 - this.ys1);
    return {
      x: this.xs1 - halfWidth,
      y: this.ys1 - halfHeight,
      width: halfWidth * 2,
      height: halfHeight * 2,
    };
  }

  getHighlightBox() {
    const { x, y, width, height } = this.getBounds();
    return { x: x - 5, y: y - 5, width: width + 10, height: height + 10 };
  }

  show(ctx) {
    const { x, y, width, height } = this.getBounds();

    ctx.save();
    ctx.strokeStyle = "black";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.rect(x, y, width, height);
    if (this.fillColor) {
      ctx.fillStyle = this.fillColor;
      ctx.fill();
    }
    ctx.stroke();
    ctx.restore();
  }

  showRubber(ctx) {
    const { x, y, width, height } = this.getBounds();
    ctx.beginPath();
    ctx.rect(x, y, width, height);
    ctx.stroke();
  }
}

module.exports = RectShape;
