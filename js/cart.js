// ===== CART SYSTEM =====
class Cart {
  constructor() {
    this.items = [];
    this.onUpdate = null;
  }

  add(product, color = null, qty = 1) {
    const key = product.id + (color || '');
    const existing = this.items.find(i => i.key === key);
    if (existing) {
      existing.qty += qty;
    } else {
      this.items.push({ key, product, color, qty });
    }
    this._notify();
  }

  remove(key) {
    this.items = this.items.filter(i => i.key !== key);
    this._notify();
  }

  updateQty(key, delta) {
    const item = this.items.find(i => i.key === key);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) this.remove(key);
    else this._notify();
  }

  total() {
    return this.items.reduce((s, i) => s + i.product.price * i.qty, 0);
  }

  count() {
    return this.items.reduce((s, i) => s + i.qty, 0);
  }

  clear() {
    this.items = [];
    this._notify();
  }

  _notify() {
    if (this.onUpdate) this.onUpdate();
  }
}

const cart = new Cart();
