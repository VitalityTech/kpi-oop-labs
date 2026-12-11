const Shape = require("./Shape");
const RectShape = require("./RectShape");
const LineShape = require("./LineShape");

class CubeShape extends Shape {
  static shapeType = "cube";
  static label = "Каркас куба";
  static icon = "./icons/cube.svg";

  constructor(x1 = 0, y1 = 0, x2 = 0, y2 = 0) {
    super(x1, y1, x2, y2);
    this.frontFace = new RectShape(0, 0, 0, 0, null);
    this.backFace = new RectShape(0, 0, 0, 0, null);
    this.edges = [
      new LineShape(),
      new LineShape(),
      new LineShape(),
      new LineShape(),
    ];
  }

  getDepth() {
    const width = Math.abs(this.xs2 - this.xs1);
    const height = Math.abs(this.ys2 - this.ys1);
    return Math.round(Math.max(12, Math.min(width, height) * 0.35));
  }

  getHighlightBox() {
    const left = Math.min(this.xs1, this.xs2);
    const top = Math.min(this.ys1, this.ys2);
    const width = Math.abs(this.xs2 - this.xs1);
    const height = Math.abs(this.ys2 - this.ys1);
    const depth = this.getDepth();
    return {
      x: left - 5,
      y: top - depth - 5,
      width: width + depth + 10,
      height: height + depth + 10,
    };
  }

  syncParts() {
    const left = Math.min(this.xs1, this.xs2);
    const right = Math.max(this.xs1, this.xs2);
    const top = Math.min(this.ys1, this.ys2);
    const bottom = Math.max(this.ys1, this.ys2);
    const cx = (left + right) / 2;
    const cy = (top + bottom) / 2;
    const depth = this.getDepth();
    const dx = depth;
    const dy = -depth;

    this.frontFace.set(cx, cy, right, bottom);
    this.backFace.set(cx + dx, cy + dy, right + dx, bottom + dy);

    const frontCorners = [
      [left, top],
      [right, top],
      [right, bottom],
      [left, bottom],
    ];
    for (let i = 0; i < 4; i += 1) {
      const [fx, fy] = frontCorners[i];
      this.edges[i].set(fx, fy, fx + dx, fy + dy);
    }
  }

  show(ctx) {
    this.syncParts();
    this.backFace.show(ctx);
    for (const edge of this.edges) {
      edge.show(ctx);
    }
    this.frontFace.show(ctx);
  }

  showRubber(ctx) {
    this.syncParts();
    this.backFace.showRubber(ctx);
    for (const edge of this.edges) {
      edge.showRubber(ctx);
    }
    this.frontFace.showRubber(ctx);
  }
}

module.exports = CubeShape;
