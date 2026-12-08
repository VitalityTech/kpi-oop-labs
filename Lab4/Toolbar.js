class Toolbar {
  /**
   * Панель інструментів, яка автоматично формує кнопки з реєстру класів фігур.
   */
  constructor(containerEl, tooltipEl, shapeClasses, onSelectShape) {
    this.containerEl = containerEl;
    this.tooltipEl = tooltipEl;
    this.shapeClasses = shapeClasses;
    this.onSelectShape = onSelectShape;
    this.buttons = new Map();
    this.itemsByType = new Map(
      shapeClasses.map((cls) => [
        cls.shapeType,
        { type: cls.shapeType, tooltip: cls.label, icon: cls.icon },
      ])
    );
    this.activeType = null;

    this.onCreate();
  }

  onCreate() {
    this.containerEl.innerHTML = "";

    for (const cls of this.shapeClasses) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "toolbar-btn";
      button.dataset.shape = cls.shapeType;
      button.setAttribute("aria-label", cls.label);

      const img = document.createElement("img");
      img.src = cls.icon;
      img.alt = "";
      img.draggable = false;
      button.appendChild(img);

      button.addEventListener("click", () => this.onCommand(cls.shapeType));
      button.addEventListener("mouseenter", () =>
        this.onNotify({ code: "TTN_NEEDTEXT", shapeType: cls.shapeType, target: button })
      );
      button.addEventListener("mouseleave", () =>
        this.onNotify({ code: "TTN_HIDE", shapeType: cls.shapeType, target: button })
      );

      this.containerEl.appendChild(button);
      this.buttons.set(cls.shapeType, button);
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
