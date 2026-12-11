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

const SHAPE_BY_TYPE = new Map(SHAPE_CLASSES.map((cls) => [cls.shapeType, cls]));
const SHAPE_BY_LABEL = new Map(SHAPE_CLASSES.map((cls) => [cls.label.toLowerCase(), cls]));

function getShapeClass(shapeType) {
  return SHAPE_BY_TYPE.get(shapeType) || null;
}

function resolveShapeClass(identifier) {
  if (!identifier) return null;
  const key = String(identifier).trim().toLowerCase();
  if (key === "крапка") return PointShape;
  return SHAPE_BY_TYPE.get(key) || SHAPE_BY_LABEL.get(key) || null;
}

module.exports = {
  SHAPE_CLASSES,
  getShapeClass,
  resolveShapeClass,
};
