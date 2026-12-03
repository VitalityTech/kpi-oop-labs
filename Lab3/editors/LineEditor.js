const ShapeEditor = require("./ShapeEditor");
const LineShape = require("../shapes/LineShape");

class LineEditor extends ShapeEditor {
  showRubber(ctx) {
    ctx.beginPath();
    ctx.moveTo(this.x1, this.y1);
    ctx.lineTo(this.x2, this.y2);
    ctx.stroke();
  }

  createShape() {
    return new LineShape(this.x1, this.y1, this.x2, this.y2);
  }
}

module.exports = LineEditor;
