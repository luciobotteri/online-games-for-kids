class QuizMap {
  constructor(svg, group, context, onGuess, isLocked) {
    this.svg = svg;
    this.group = group;
    this.context = context;
    this.onGuess = onGuess;
    this.isLocked = isLocked;
    this.paths = [];
    this.pointers = new Map();
    this.fit();

    svg.addEventListener("wheel", event => {
      event.preventDefault();
      if (!this.isLocked()) {
        this.zoom(event.deltaY < 0 ? 0.85 : 1 / 0.85, this.point(event));
      }
    }, { passive: false });
    svg.addEventListener("pointerdown", event => this.pointerDown(event));
    svg.addEventListener("pointermove", event => this.pointerMove(event));
    svg.addEventListener("pointerup", event => this.pointerEnd(event, true));
    svg.addEventListener("pointercancel", event => this.pointerEnd(event, false));
    svg.addEventListener("lostpointercapture", event => this.pointerEnd(event, false));
  }

  createSvgElement(tag, attributes) {
    const element = document.createElementNS(this.svg.namespaceURI, tag);
    for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
    return element;
  }

  load(regions, context = []) {
    const shape = d => this.createSvgElement("path", { d, "fill-rule": "evenodd" });
    this.context.replaceChildren(...context.map(shape));
    this.paths = regions.map(([, geometry, micro, marker], index) => {
      const path = shape(geometry);
      const region = marker ? this.createSvgElement("g", {}) : path;
      if (marker) {
        const [cx, cy] = marker;
        const circle = this.createSvgElement("circle", { cx, cy, r: 0.02, class: "at-marker" });
        region.append(path, circle);
      }
      region.setAttribute("class", micro ? "at-region micro" : "at-region");
      region.setAttribute("tabindex", "0");
      region.setAttribute("aria-label", "Area " + (index + 1));
      region.setAttribute("role", "button");
      region.dataset.index = index;
      region.addEventListener("keydown", event => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          this.onGuess(index);
        }
      });
      return region;
    });
    this.group.replaceChildren(...this.paths);
    this.fit();
  }

  fit() {
    for (const id of this.pointers.keys()) {
      if (this.svg.hasPointerCapture(id)) this.svg.releasePointerCapture(id);
    }
    this.pointers.clear();
    this.previous = null;
    this.setBox(0, 0, 1000);
  }

  setBox(x, y, width) {
    const w = Math.max(4, Math.min(1000, width));
    const h = w * 0.62;
    this.box = [Math.min(1000 - w, Math.max(0, x)), Math.min(620 - h, Math.max(0, y)), w, h];
    this.svg.setAttribute("viewBox", this.box.join(" "));
  }

  point({ clientX, clientY }) {
    const point = this.svg.createSVGPoint();
    point.x = clientX;
    point.y = clientY;
    return point.matrixTransform(this.svg.getScreenCTM().inverse());
  }

  zoom(factor, point) {
    if (this.isLocked()) return;
    const [x, y, w, h] = this.box;
    const anchor = point || { x: x + w / 2, y: y + h / 2 };
    const width = Math.max(4, Math.min(1000, w * factor));
    const ratio = width / w;
    this.setBox(anchor.x + (x - anchor.x) * ratio, anchor.y + (y - anchor.y) * ratio, width);
  }

  showAnswer(path) {
    const bounds = path.getBBox();
    const [x, y, width, height] = this.box;
    const marker = path.querySelector(".at-marker");
    const centerX = marker ? marker.cx.baseVal.value : bounds.x + bounds.width / 2;
    const centerY = marker ? marker.cy.baseVal.value : bounds.y + bounds.height / 2;
    if (marker && width > 100) {
      this.setBox(centerX - 50, centerY - 31, 100);
    } else if (path.classList.contains("micro") &&
        Math.max(bounds.width, bounds.height) < width / 32) {
      this.setBox(centerX - 20, centerY - 12.4, 40);
    } else if (centerX < x || centerX > x + width || centerY < y || centerY > y + height) {
      this.setBox(0, 0, 1000);
    }
  }

  gesture() {
    const [first, second] = this.pointers.values();
    if (!first || !second) return first;
    return {
      clientX: (first.clientX + second.clientX) / 2,
      clientY: (first.clientY + second.clientY) / 2,
      distance: Math.hypot(first.clientX - second.clientX, first.clientY - second.clientY),
    };
  }

  pointerDown(event) {
    if (this.isLocked() || (event.pointerType === "mouse" && event.button !== 0)) return;
    const point = { clientX: event.clientX, clientY: event.clientY };
    this.moved = this.pointers.size > 0;
    if (!this.moved) this.start = point;
    this.pointers.set(event.pointerId, point);
    this.previous = this.gesture();
    this.svg.setPointerCapture(event.pointerId);
  }

  pointerMove(event) {
    if (this.isLocked() || !this.pointers.has(event.pointerId)) return;
    this.pointers.set(event.pointerId, { clientX: event.clientX, clientY: event.clientY });
    const now = this.gesture();
    const previous = this.previous;
    if (!this.moved && Math.hypot(now.clientX - this.start.clientX, now.clientY - this.start.clientY) < 6) return;
    this.moved = true;
    if (now.distance && previous.distance) this.zoom(previous.distance / now.distance, this.point(previous));
    const before = this.point(previous);
    const after = this.point(now);
    const [x, y, width] = this.box;
    this.setBox(x + before.x - after.x, y + before.y - after.y, width);
    this.previous = now;
  }

  pointerEnd(event, allowTap) {
    if (!this.pointers.has(event.pointerId)) return;
    const tap = allowTap && !this.moved && this.pointers.size === 1 &&
      Math.hypot(event.clientX - this.start.clientX, event.clientY - this.start.clientY) < 6;
    this.pointers.delete(event.pointerId);
    this.previous = this.gesture();
    if (!allowTap) this.moved = true;
    if (tap && !this.isLocked()) {
      const path = document.elementFromPoint(event.clientX, event.clientY)?.closest(".at-region");
      if (path) this.onGuess(Number(path.dataset.index), event);
    }
  }
}
