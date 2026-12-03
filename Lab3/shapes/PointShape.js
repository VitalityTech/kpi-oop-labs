const Shape = require("./Shape");

class PointShape extends Shape {
  show(ctx) {
    ctx.save();
    ctx.fillStyle = "black";
    ctx.beginPath();
    ctx.arc(this.xs1, this.ys1, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

module.exports = PointShape;
