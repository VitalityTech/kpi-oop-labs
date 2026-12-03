const ShapeEditor = require("./ShapeEditor");
const PointShape = require("../shapes/PointShape");

class PointEditor extends ShapeEditor {
  showRubber(ctx) {
    // Для крапки гумовий слід не потрібен
  }

  createShape() {
    return new PointShape(this.x1, this.y1, this.x1, this.y1);
  }
}

module.exports = PointEditor;
