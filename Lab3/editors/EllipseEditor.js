const ShapeEditor = require("./ShapeEditor");
const EllipseShape = require("../shapes/EllipseShape");

class EllipseEditor extends ShapeEditor {
  showRubber(ctx) {
    const centerX = (this.x1 + this.x2) / 2;
    const centerY = (this.y1 + this.y2) / 2;
    const radiusX = Math.abs(this.x2 - this.x1) / 2;
    const radiusY = Math.abs(this.y2 - this.y1) / 2;

    ctx.beginPath();
    ctx.ellipse(centerX, centerY, radiusX, radiusY, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  createShape() {
    return new EllipseShape(this.x1, this.y1, this.x2, this.y2);
  }
}

module.exports = EllipseEditor;
