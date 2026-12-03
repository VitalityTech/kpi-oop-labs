class Shape {
  constructor(x1 = 0, y1 = 0, x2 = 0, y2 = 0) {
    if (new.target === Shape) {
      throw new Error("Неможливо створити екземпляр абстрактного класу Shape.");
    }
    this.xs1 = x1;
    this.ys1 = y1;
    this.xs2 = x2;
    this.ys2 = y2;
  }

  set(x1, y1, x2, y2) {
    this.xs1 = x1;
    this.ys1 = y1;
    this.xs2 = x2;
    this.ys2 = y2;
  }

  show(ctx) {
    throw new Error("Метод show(ctx) повинен бути реалізований у класі-нащадку.");
  }
}

module.exports = Shape;
