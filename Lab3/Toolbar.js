const TOOLBAR_ITEMS = [
  { type: "point", tooltip: "Крапка", icon: "./icons/point.svg" },
  { type: "line", tooltip: "Лінія", icon: "./icons/line.svg" },
  { type: "rect", tooltip: "Прямокутник", icon: "./icons/rect.svg" },
  { type: "ellipse", tooltip: "Еліпс", icon: "./icons/ellipse.svg" },
];

class Toolbar {
  /**
   * Клас панелі інструментів з іконками та обробкою сповіщень OnNotify (tooltips).
   */
  constructor(containerEl, tooltipEl, onSelectShape) {
    this.containerEl = containerEl;
    this.tooltipEl = tooltipEl;
    this.onSelectShape = onSelectShape;
    this.buttons = new Map();
    this.itemsByType = new Map(TOOLBAR_ITEMS.map((item) => [item.type, item]));
    this.activeType = null;

    this.onCreate();
  }

  onCreate() {
    this.containerEl.innerHTML = "";

    for (const item of TOOLBAR_ITEMS) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "toolbar-btn";
      button.dataset.shape = item.type;
      button.setAttribute("aria-label", item.tooltip);

      const img = document.createElement("img");
      img.src = item.icon;
      img.alt = "";
      img.draggable = false;
      button.appendChild(img);

      button.addEventListener("click", () => this.onCommand(item.type));
      button.addEventListener("mouseenter", () =>
        this.onNotify({ code: "TTN_NEEDTEXT", shapeType: item.type, target: button })
      );
      button.addEventListener("mouseleave", () =>
        this.onNotify({ code: "TTN_HIDE", shapeType: item.type, target: button })
      );

      this.containerEl.appendChild(button);
      this.buttons.set(item.type, button);
    }
  }

  onCommand(shapeType) {
    this.setActive(shapeType);
    if (typeof this.onSelectShape === "function") {
      this.onSelectShape(shapeType);
    }
  }

  onNotify(notification) {
    if (!this.tooltipEl || !notification) return;

    if (notification.code === "TTN_NEEDTEXT") {
      const item = this.itemsByType.get(notification.shapeType);
      if (!item || !notification.target) return;

      const rect = notification.target.getBoundingClientRect();
      this.tooltipEl.textContent = item.tooltip;
      this.tooltipEl.style.left = `${Math.round(rect.left)}px`;
      this.tooltipEl.style.top = `${Math.round(rect.bottom + 4)}px`;
      this.tooltipEl.classList.add("visible");
      return;
    }

    if (notification.code === "TTN_HIDE") {
      this.tooltipEl.classList.remove("visible");
    }
  }

  setActive(shapeType) {
    this.activeType = shapeType;
    for (const [type, button] of this.buttons.entries()) {
      button.classList.toggle("active", type === shapeType);
    }
  }
}

module.exports = Toolbar;
