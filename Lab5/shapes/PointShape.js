const Shape = require("./Shape");

class PointShape extends Shape {
  static shapeType = "point";
  static label = "Точка";
  static icon = "./icons/point.svg";

  getHighlightBox() {
    return { x: this.xs1 - 7, y: this.ys1 - 7, width: 14, height: 14 };
  }

  show(ctx) {
    ctx.save();
    ctx.fillStyle = "black";
    ctx.beginPath();
    ctx.arc(this.xs1, this.ys1, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  showRubber(ctx) {
    // Для крапки гумовий слід не потрібен
  }
}

module.exports = PointShape;
