const PointShape = require("./PointShape");
const LineShape = require("./LineShape");
const RectShape = require("./RectShape");
const EllipseShape = require("./EllipseShape");
const LineOOShape = require("./LineOOShape");
const CubeShape = require("./CubeShape");

const SHAPE_CLASSES = [
  PointShape,
  LineShape,
  RectShape,
  EllipseShape,
  LineOOShape,
  CubeShape,
];

const SHAPE_MAP = new Map(SHAPE_CLASSES.map((cls) => [cls.shapeType, cls]));

function getShapeClass(shapeType) {
  return SHAPE_MAP.get(shapeType) || null;
}

module.exports = {
  SHAPE_CLASSES,
  getShapeClass,
};
