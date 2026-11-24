const Shape = require("./Shape");

class EllipseShape extends Shape {
  show(ctx) {
    const radiusX = Math.abs(this.xs2 - this.xs1);
    const radiusY = Math.abs(this.ys2 - this.ys1);

    ctx.save();
    ctx.fillStyle = "white";
    ctx.strokeStyle = "black";
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.ellipse(this.xs1, this.ys1, radiusX, radiusY, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

module.exports = EllipseShape;