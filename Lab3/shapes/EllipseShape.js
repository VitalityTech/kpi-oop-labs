const Shape = require("./Shape");

class EllipseShape extends Shape {
  show(ctx) {
    const centerX = (this.xs1 + this.xs2) / 2;
    const centerY = (this.ys1 + this.ys2) / 2;
    const radiusX = Math.abs(this.xs2 - this.xs1) / 2;
    const radiusY = Math.abs(this.ys2 - this.ys1) / 2;

    ctx.save();
    ctx.strokeStyle = "black";
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.ellipse(centerX, centerY, radiusX, radiusY, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

module.exports = EllipseShape;
