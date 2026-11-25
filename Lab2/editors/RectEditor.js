const ShapeEditor = require("./ShapeEditor");
const RectShape = require("../shapes/RectShape");

class RectEditor extends ShapeEditor {
  showRubber(ctx) {
    const x = Math.min(this.x1, this.x2);
    const y = Math.min(this.y1, this.y2);
    const width = Math.abs(this.x2 - this.x1);
    const height = Math.abs(this.y2 - this.y1);

    ctx.beginPath();
    ctx.rect(x, y, width, height);
    ctx.stroke();
  }

  createShape() {
    return new RectShape(this.x1, this.y1, this.x2, this.y2);
  }
}

module.exports = RectEditor;