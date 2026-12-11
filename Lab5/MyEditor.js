const MAX_SHAPES = 107;

class MyEditor {
  static #instance = null;

  /**
   * Класична реалізація патерну Singleton (варіант 6, парний).
   */
  static getInstance(canvas = null) {
    if (!MyEditor.#instance) {
      MyEditor.#instance = new MyEditor(canvas);
    } else if (canvas) {
      MyEditor.#instance.attachCanvas(canvas);
    }
    return MyEditor.#instance;
  }

  constructor(canvas = null) {
    if (MyEditor.#instance) {
      throw new Error("Екземпляр MyEditor вже існує. Використовуйте MyEditor.getInstance().");
    }
    this.canvas = null;
    this.ctx = null;
    this.pcshape = new Array(MAX_SHAPES).fill(null);
    this.shapeCount = 0;
    this.selectedIndex = -1;
    this.currentShapeClass = null;
    this.previewShape = null;
    this.isDrawing = false;
    this.x1 = 0;
    this.y1 = 0;
    this.onChangeCallback = null;

    if (canvas) {
      this.attachCanvas(canvas);
    }
  }

  attachCanvas(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
  }

  setOnChange(callback) {
    this.onChangeCallback = callback;
  }

  notifyChange() {
    if (typeof this.onChangeCallback === "function") {
      this.onChangeCallback(this.getRecords());
    }
  }

  start(ShapeClass) {
    this.currentShapeClass = ShapeClass;
    this.isDrawing = false;
    this.previewShape = null;
  }

  onLBdown(x, y) {
    if (!this.currentShapeClass) return;
    this.isDrawing = true;
    this.x1 = x;
    this.y1 = y;
    this.previewShape = new this.currentShapeClass(x, y, x, y);
  }

  onMouseMove(x, y) {
    if (!this.isDrawing || !this.previewShape) return;
    this.previewShape.set(this.x1, this.y1, x, y);
    this.onPaint();
  }

  onLBup(x, y) {
    if (!this.isDrawing || !this.previewShape) return;
    this.isDrawing = false;
    this.previewShape.set(this.x1, this.y1, x, y);

    if (this.shapeCount < MAX_SHAPES) {
      this.pcshape[this.shapeCount] = this.previewShape;
      this.shapeCount += 1;
      this.selectedIndex = -1;
    } else if (typeof alert === "function") {
      alert(`Досягнуто максимальної кількості об'єктів (${MAX_SHAPES}).`);
    }

    this.previewShape = null;
    this.onPaint();
    this.notifyChange();
  }

  setSelectedIndex(index) {
    if (index >= 0 && index < this.shapeCount) {
      this.selectedIndex = index;
    } else {
      this.selectedIndex = -1;
    }
    this.onPaint();
  }

  removeAt(index) {
    if (index < 0 || index >= this.shapeCount) return false;
    for (let i = index; i < this.shapeCount - 1; i += 1) {
      this.pcshape[i] = this.pcshape[i + 1];
    }
    this.pcshape[this.shapeCount - 1] = null;
    this.shapeCount -= 1;
    this.selectedIndex = -1;
    this.onPaint();
    this.notifyChange();
    return true;
  }

  getRecords() {
    const records = [];
    for (let i = 0; i < this.shapeCount; i += 1) {
      if (this.pcshape[i]) {
        records.push(this.pcshape[i].toRecord());
      }
    }
    return records;
  }

  toCSV() {
    const lines = ["Назва,x1,y1,x2,y2"];
    for (const rec of this.getRecords()) {
      lines.push(`${rec.name},${rec.x1},${rec.y1},${rec.x2},${rec.y2}`);
    }
    return lines.join("\n");
  }

  loadFromCSV(csvText, resolveShapeClass) {
    if (!csvText || typeof resolveShapeClass !== "function") return 0;

    const lines = csvText
      .replace(/\r\n/g, "\n")
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line.length > 0);

    this.pcshape.fill(null);
    this.shapeCount = 0;
    this.selectedIndex = -1;

    for (const line of lines) {
      if (line.toLowerCase().startsWith("назва,")) continue;
      const parts = line.split(/[;,]/).map((s) => s.trim());
      if (parts.length < 5) continue;

      const ShapeClass = resolveShapeClass(parts[0]);
      const x1 = Number(parts[1]);
      const y1 = Number(parts[2]);
      const x2 = Number(parts[3]);
      const y2 = Number(parts[4]);

      if (!ShapeClass || [x1, y1, x2, y2].some((v) => Number.isNaN(v))) continue;
      if (this.shapeCount >= MAX_SHAPES) break;

      this.pcshape[this.shapeCount] = new ShapeClass(x1, y1, x2, y2);
      this.shapeCount += 1;
    }

    this.onPaint();
    this.notifyChange();
    return this.shapeCount;
  }

  onPaint() {
    if (!this.ctx || !this.canvas) return;
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    for (let i = 0; i < this.shapeCount; i += 1) {
      if (this.pcshape[i]) {
        this.pcshape[i].show(this.ctx);
      }
    }

    if (this.selectedIndex >= 0 && this.selectedIndex < this.shapeCount && this.pcshape[this.selectedIndex]) {
      this.pcshape[this.selectedIndex].drawHighlight(this.ctx);
    }

    if (this.isDrawing && this.previewShape) {
      this.previewShape.drawRubber(this.ctx);
    }
  }

  clear() {
    this.pcshape.fill(null);
    this.shapeCount = 0;
    this.selectedIndex = -1;
    this.previewShape = null;
    this.isDrawing = false;
    this.onPaint();
    this.notifyChange();
  }
}

module.exports = MyEditor;
