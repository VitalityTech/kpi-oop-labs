const Shape = require("./Shape");
const LineShape = require("./LineShape");
const EllipseShape = require("./EllipseShape");

const ENDPOINT_RADIUS = 8;
const ENDPOINT_FILL = "#8ecae6";

class LineOOShape extends Shape {
  static shapeType = "line_oo";
  static label = "Лінія з кружечками";
  static icon = "./icons/line_oo.svg";

  constructor(x1 = 0, y1 = 0, x2 = 0, y2 = 0) {
    super(x1, y1, x2, y2);
    this.linePart = new LineShape();
    this.startCircle = new EllipseShape(0, 0, 0, 0, ENDPOINT_FILL);
    this.endCircle = new EllipseShape(0, 0, 0, 0, ENDPOINT_FILL);
  }

  getHighlightBox() {
    const left = Math.min(this.xs1, this.xs2) - ENDPOINT_RADIUS - 4;
    const top = Math.min(this.ys1, this.ys2) - ENDPOINT_RADIUS - 4;
    const width = Math.abs(this.xs2 - this.xs1) + (ENDPOINT_RADIUS + 4) * 2;
    const height = Math.abs(this.ys2 - this.ys1) + (ENDPOINT_RADIUS + 4) * 2;
    return { x: left, y: top, width, height };
  }

  syncParts() {
    this.linePart.set(this.xs1, this.ys1, this.xs2, this.ys2);
    this.startCircle.set(
      this.xs1 - ENDPOINT_RADIUS,
      this.ys1 - ENDPOINT_RADIUS,
      this.xs1 + ENDPOINT_RADIUS,
      this.ys1 + ENDPOINT_RADIUS
    );
    this.endCircle.set(
      this.xs2 - ENDPOINT_RADIUS,
      this.ys2 - ENDPOINT_RADIUS,
      this.xs2 + ENDPOINT_RADIUS,
      this.ys2 + ENDPOINT_RADIUS
    );
  }

  show(ctx) {
    this.syncParts();
    this.linePart.show(ctx);
    this.startCircle.show(ctx);
    this.endCircle.show(ctx);
  }

  showRubber(ctx) {
    this.syncParts();
    this.linePart.showRubber(ctx);
    this.startCircle.showRubber(ctx);
    this.endCircle.showRubber(ctx);
  }
}

module.exports = LineOOShape;
