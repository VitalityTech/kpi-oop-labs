const Shape = require("./Shape");

class RectShape extends Shape {
  show(ctx) {
    const halfWidth = Math.abs(this.xs2 - this.xs1);
    const halfHeight = Math.abs(this.ys2 - this.ys1);
    const x = this.xs1 - halfWidth;
    const y = this.ys1 - halfHeight;
    const width = halfWidth * 2;
    const height = halfHeight * 2;

    ctx.save();
    ctx.fillStyle = "lightgreen";
    ctx.strokeStyle = "black";
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.rect(x, y, width, height);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

module.exports = RectShape;
