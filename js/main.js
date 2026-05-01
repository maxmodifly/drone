// ===== MAIN APP =====
document.addEventListener('DOMContentLoaded', () => {

  // --- Init 3D Viewer ---
  droneViewer = new DroneViewer('droneCanvas');
  droneViewer.onPartSelect = (partId, label) => {
    setActivePart(partId);
    document.getElementById('selectedPartLabel').textContent = `✅ เลือก: ${label}`;
  };

  // --- State ---
  let activePart = 'frame';
  let activeColor = '#1a2a3a';
  let selectedProductId = null;

  // --- Color Swatches ---
  const colorGrid = document.getElementById('colorGrid');
  PRESET_COLORS.forEach(c => {
    const sw = document.createElement('div');
    sw.className = 'color-swatch';
    sw.style.background = c.hex;
    sw.title = c.label;
    sw.addEventListener('click', () => {
      document.querySelectorAll('.color-swatch').forEach(s => s.classList.remove('active'));
      sw.classList.add('active');
      activeColor = c.hex;
      applyColorToActivePart();
    });
    colorGrid.appendChild(sw);
  });

  document.getElementById('applyCustomColor').addEventListener('click', () => {
    activeColor = document.getElementById('customColor').value;
    document.querySelectorAll('.color-swatch').forEach(s => s.classList.remove('active'));
    applyColorToActivePart();
  });

  function applyColorToActivePart() {
    const meshPart = partToMesh(activePart);
    if (meshPart) droneViewer.setPartColor(meshPart, activeColor);
  }

  function partToMesh(part) {
    const map = {
      frame: 'body', arm: 'arm', prop_guard: 'prop_guard',
      landing: 'landing', tank: 'tank', camera_mount: 'camera_mount'
    };
    return map[part] || null;
  }

  // --- Part Tabs ---
  function setActivePart(partId) {
    activePart = partId;
    document.querySelectorAll('.part-tab').forEach(t => {
      t.classList.toggle('active', t.dataset.part === partId);
    });
    droneViewer.highlightPart(partToMesh(partId));
    renderProductList(partId);
    selectedProductId = null;
    document.querySelectorAll('.product-card-mini').forEach(c => c.classList.remove('selected'));
  }

  document.querySelectorAll('.part-tab').forEach(tab => {
    tab.addEventListener('click', () => setActivePart(tab.dataset.part));
  });

  // --- Product List (panel) ---
  function renderProductList(partId) {
    const list = document.getElementById('productList');
    const products = PRODUCTS.filter(p => p.part === partId);
    list.innerHTML = '';
    if (products.length === 0) {
      list.innerHTML = '<p style="color:#8892b0;font-size:0.88rem;">ไม่มีสินค้าสำหรับชิ้นส่วนนี้</p>';
      return;
    }
    products.forEach(product => {
      const card = document.createElement('div');
      card.className = 'product-card-mini';
      card.dataset.id = product.id;
      card.innerHTML = `
        <div class="product-icon">${product.icon}</div>
        <div class="product-info">
          <div class="product-name">${product.name}</div>
          <div class="product-desc">${product.material} · ${product.weight}</div>
        </div>
        <div style="display:flex;flex-direction:column;align-items:flex-end;gap:6px">
          <div class="product-price">฿${product.price.toLocaleString()}</div>
          <button class="add-to-cart-mini" data-id="${product.id}">+ตะกร้า</button>
        </div>
      `;
      card.addEventListener('click', (e) => {
        if (e.target.classList.contains('add-to-cart-mini')) return;
        document.querySelectorAll('.product-card-mini').forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        selectedProductId = product.id;
        // Apply color & highlight
        const meshPart = partToMesh(product.part);
        if (meshPart) droneViewer.highlightPart(meshPart);
        document.getElementById('selectedPartLabel').textContent = `✅ เลือก: ${product.name}`;
      });
      card.querySelector('.add-to-cart-mini').addEventListener('click', () => {
        cart.add(product, activeColor);
        showToast(`เพิ่ม ${product.name} ลงตะกร้าแล้ว`);
      });
      list.appendChild(card);
    });
  }

  renderProductList('frame');

  // --- All Products Grid ---
  function renderAllProducts(filter = 'all') {
    const grid = document.getElementById('allProductGrid');
    const products = filter === 'all' ? PRODUCTS : PRODUCTS.filter(p => p.part === filter);
    grid.innerHTML = '';
    products.forEach(product => {
      const card = document.createElement('div');
      card.className = 'product-card';
      card.dataset.part = product.part;
      card.innerHTML = `
        <div class="product-thumb">${product.icon}</div>
        <div class="product-body">
          <h3>${product.name}</h3>
          <p class="desc">${product.desc}</p>
          <div class="product-meta">
            ${product.tags.map(t => `<span class="tag">${t}</span>`).join('')}
          </div>
        </div>
        <div class="product-footer">
          <span class="price">฿${product.price.toLocaleString()}</span>
          <button class="add-to-cart" data-id="${product.id}">+ ตะกร้า</button>
        </div>
      `;
      card.querySelector('.add-to-cart').addEventListener('click', () => {
        cart.add(product);
        showToast(`เพิ่ม ${product.name} ลงตะกร้าแล้ว`);
      });
      grid.appendChild(card);
    });
  }

  renderAllProducts();

  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderAllProducts(btn.dataset.filter);
    });
  });

  // --- Cart UI ---
  cart.onUpdate = updateCartUI;

  function updateCartUI() {
    const count = cart.count();
    document.getElementById('cartCount').textContent = count;

    const itemsEl = document.getElementById('cartItems');
    const totalEl = document.getElementById('cartTotal');

    if (cart.items.length === 0) {
      itemsEl.innerHTML = '<p class="empty-cart">ยังไม่มีสินค้าในตะกร้า</p>';
    } else {
      itemsEl.innerHTML = '';
      cart.items.forEach(item => {
        const el = document.createElement('div');
        el.className = 'cart-item';
        const colorDot = item.color
          ? `<span style="display:inline-block;width:12px;height:12px;border-radius:50%;background:${item.color};margin-right:4px;vertical-align:middle"></span>` : '';
        el.innerHTML = `
          <div class="cart-item-icon">${item.product.icon}</div>
          <div class="cart-item-info">
            <div class="cart-item-name">${item.product.name}</div>
            <div class="cart-item-meta">${colorDot}${item.color || ''} · ${item.product.material}</div>
            <div class="cart-item-qty">
              <button class="qty-btn" data-key="${item.key}" data-delta="-1">−</button>
              <span>${item.qty}</span>
              <button class="qty-btn" data-key="${item.key}" data-delta="1">+</button>
            </div>
          </div>
          <div style="display:flex;flex-direction:column;align-items:flex-end;gap:6px">
            <div class="cart-item-price">฿${(item.product.price * item.qty).toLocaleString()}</div>
            <button class="cart-item-remove" data-key="${item.key}">🗑</button>
          </div>
        `;
        itemsEl.appendChild(el);
      });

      itemsEl.querySelectorAll('.qty-btn').forEach(btn => {
        btn.addEventListener('click', () => cart.updateQty(btn.dataset.key, parseInt(btn.dataset.delta)));
      });
      itemsEl.querySelectorAll('.cart-item-remove').forEach(btn => {
        btn.addEventListener('click', () => cart.remove(btn.dataset.key));
      });
    }

    totalEl.textContent = `฿${cart.total().toLocaleString()}`;
  }

  // Cart open/close
  const cartModal = document.getElementById('cartModal');
  const cartOverlay = document.getElementById('cartOverlay');
  document.getElementById('cartBtn').addEventListener('click', () => {
    cartModal.classList.add('active');
    cartOverlay.classList.add('active');
  });
  const closeCart = () => {
    cartModal.classList.remove('active');
    cartOverlay.classList.remove('active');
  };
  document.getElementById('closeCart').addEventListener('click', closeCart);
  cartOverlay.addEventListener('click', closeCart);

  // Checkout
  document.getElementById('checkoutBtn').addEventListener('click', () => {
    if (cart.items.length === 0) {
      showToast('กรุณาเลือกสินค้าก่อน');
      return;
    }
    closeCart();
    openOrderModal();
  });

  // --- Order Modal ---
  const orderModal = document.getElementById('orderModal');
  const orderOverlay = document.getElementById('orderOverlay');

  function openOrderModal() {
    // Build summary
    const summary = document.getElementById('orderSummary');
    let html = '<strong>สรุปรายการสั่งซื้อ</strong><br>';
    cart.items.forEach(item => {
      html += `• ${item.product.name} x${item.qty} ${item.color ? `(${item.color})` : ''} = ฿${(item.product.price * item.qty).toLocaleString()}<br>`;
    });
    html += `<br><strong>รวมทั้งสิ้น: ฿${cart.total().toLocaleString()}</strong>`;
    summary.innerHTML = html;

    orderModal.classList.add('active');
    orderOverlay.classList.add('active');
  }

  const closeOrder = () => {
    orderModal.classList.remove('active');
    orderOverlay.classList.remove('active');
  };
  document.getElementById('cancelOrder').addEventListener('click', closeOrder);
  orderOverlay.addEventListener('click', closeOrder);

  document.getElementById('orderForm').addEventListener('submit', (e) => {
    e.preventDefault();
    closeOrder();
    cart.clear();
    showToast('✅ สั่งซื้อสำเร็จ! เราจะติดต่อกลับเร็วๆ นี้');
  });

  // --- Toast ---
  function showToast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 2800);
  }

  window.showToast = showToast;
  window.setActivePart = setActivePart;
});
