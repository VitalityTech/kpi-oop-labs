const Shape = require("./Shape");

class LineShape extends Shape {
  show(ctx) {
    ctx.save();
    ctx.strokeStyle = "black";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(this.xs1, this.ys1);
    ctx.lineTo(this.xs2, this.ys2);
    ctx.stroke();
    ctx.restore();
  }
}

module.exports = LineShape;
