const ShapeEditor = require("./ShapeEditor");
const EllipseShape = require("../shapes/EllipseShape");

class EllipseEditor extends ShapeEditor {
  showRubber(ctx) {
    const radiusX = Math.abs(this.x2 - this.x1);
    const radiusY = Math.abs(this.y2 - this.y1);

    ctx.beginPath();
    ctx.ellipse(this.x1, this.y1, radiusX, radiusY, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  createShape() {
    return new EllipseShape(this.x1, this.y1, this.x2, this.y2);
  }
}

module.exports = EllipseEditor;