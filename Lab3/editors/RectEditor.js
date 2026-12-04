const ShapeEditor = require("./ShapeEditor");
const RectShape = require("../shapes/RectShape");

class RectEditor extends ShapeEditor {
  showRubber(ctx) {
    const halfWidth = Math.abs(this.x2 - this.x1);
    const halfHeight = Math.abs(this.y2 - this.y1);
    const x = this.x1 - halfWidth;
    const y = this.y1 - halfHeight;
    const width = halfWidth * 2;
    const height = halfHeight * 2;

    ctx.beginPath();
    ctx.rect(x, y, width, height);
    ctx.stroke();
  }

  createShape() {
    return new RectShape(this.x1, this.y1, this.x2, this.y2);
  }
}

module.exports = RectEditor;
