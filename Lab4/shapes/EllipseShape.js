const Shape = require("./Shape");

class EllipseShape extends Shape {
  static shapeType = "ellipse";
  static label = "Еліпс";
  static icon = "./icons/ellipse.svg";

  constructor(x1 = 0, y1 = 0, x2 = 0, y2 = 0, fillColor = null) {
    super(x1, y1, x2, y2);
    this.fillColor = fillColor;
  }

  getEllipseParams() {
    return {
      centerX: (this.xs1 + this.xs2) / 2,
      centerY: (this.ys1 + this.ys2) / 2,
      radiusX: Math.abs(this.xs2 - this.xs1) / 2,
      radiusY: Math.abs(this.ys2 - this.ys1) / 2,
    };
  }

  show(ctx) {
    const { centerX, centerY, radiusX, radiusY } = this.getEllipseParams();

    ctx.save();
    ctx.strokeStyle = "black";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(centerX, centerY, radiusX, radiusY, 0, 0, Math.PI * 2);
    if (this.fillColor) {
      ctx.fillStyle = this.fillColor;
      ctx.fill();
    }
    ctx.stroke();
    ctx.restore();
  }

  showRubber(ctx) {
    const { centerX, centerY, radiusX, radiusY } = this.getEllipseParams();
    ctx.beginPath();
    ctx.ellipse(centerX, centerY, radiusX, radiusY, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

module.exports = EllipseShape;
