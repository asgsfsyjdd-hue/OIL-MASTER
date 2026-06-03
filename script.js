(() => {
  const products = [
    {
      id: 'hair-citrus',
      category: 'hair',
      title: 'Citrus Glow Hair Oil',
      desc: 'Lightweight hydration for frizz control and silky shine.',
      size: '30 ml',
      price: 18.0,
      tag: 'Hair',
      scent: 'Citrus & Bergamot',
      imageVariant: 1,
    },
    {
      id: 'beard-cedar',
      category: 'beard',
      title: 'Cedar Soft Beard Oil',
      desc: 'Conditions skin, softens hair, and helps reduce flyaways.',
      size: '25 ml',
      price: 16.0,
      tag: 'Beard',
      scent: 'Cedarwood & Warm Spice',
      imageVariant: 2,
    },
    {
      id: 'groomage-vanilla',
      category: 'groomage',
      title: 'Vanilla Groomage Oil',
      desc: 'Quick-absorbing blend for shape, gloss, and comfort.',
      size: '30 ml',
      price: 19.0,
      tag: 'Groomage',
      scent: 'Vanilla & Amber',
      imageVariant: 3,
    },
    {
      id: 'hair-hydration-rose',
      category: 'hair',
      title: 'Rose Silk Hair Oil',
      desc: 'Nourishes dry strands and adds a soft, healthy luster.',
      size: '30 ml',
      price: 20.0,
      tag: 'Hair',
      scent: 'Rose & Honey',
      imageVariant: 2,
    },
    {
      id: 'beard-oak',
      category: 'beard',
      title: 'Oak & Smoke Beard Oil',
      desc: 'For bold beards—smooth feel with a subtle smoky finish.',
      size: '25 ml',
      price: 17.5,
      tag: 'Beard',
      scent: 'Oak & Smoke',
      imageVariant: 1,
    },
    {
      id: 'groomage-nightcap',
      category: 'groomage',
      title: 'Nightcap Groomage Oil',
      desc: 'Tames unruly hair and supports a clean, polished look.',
      size: '30 ml',
      price: 21.0,
      tag: 'Groomage',
      scent: 'Sandalwood & Vanilla',
      imageVariant: 3,
    },
  ];

  const els = {
    productGrid: document.getElementById('productGrid'),
    productTemplate: document.getElementById('productTemplate'),
    filterBtns: Array.from(document.querySelectorAll('[data-filter]')),

    cartBtn: document.getElementById('cartBtn'),
    cartDrawer: document.getElementById('cartDrawer'),
    closeDrawer: document.getElementById('closeDrawer'),
    drawerOverlay: document.getElementById('drawerOverlay'),
    cartItems: document.getElementById('cartItems'),
    cartEmpty: document.getElementById('cartEmpty'),
    cartSubtotal: document.getElementById('cartSubtotal'),
    cartCount: document.getElementById('cartCount'),
    clearCart: document.getElementById('clearCart'),
    checkoutBtn: document.getElementById('checkoutBtn'),

    year: document.getElementById('year'),
    contactForm: document.getElementById('contactForm'),
    formNote: document.getElementById('formNote'),
  };

  const state = {
    filter: 'all',
    cart: new Map(), // productId -> qty
  };

  function money(n) {
    return `$${n.toFixed(2)}`;
  }

  function getProductById(id) {
    return products.find(p => p.id === id);
  }

  function calcCartSubtotal() {
    let sum = 0;
    for (const [id, qty] of state.cart.entries()) {
      const p = getProductById(id);
      if (p) sum += p.price * qty;
    }
    return sum;
  }

  function cartCount() {
    let total = 0;
    for (const qty of state.cart.values()) total += qty;
    return total;
  }

  function setDrawerOpen(open) {
    els.drawerOverlay.hidden = !open;
    els.cartDrawer.hidden = !open;
    document.body.style.overflow = open ? 'hidden' : '';
  }

  function renderCart() {
    els.cartItems.innerHTML = '';

    const count = cartCount();
    els.cartCount.textContent = String(count);

    const subtotal = calcCartSubtotal();
    els.cartSubtotal.textContent = money(subtotal);

    if (count === 0) {
      els.cartEmpty.style.display = 'block';
      return;
    }
    els.cartEmpty.style.display = 'none';

    const items = Array.from(state.cart.entries())
      .map(([id, qty]) => ({ product: getProductById(id), qty }))
      .filter(x => x.product);

    for (const { product, qty } of items) {
      const item = document.createElement('div');
      item.className = 'cart-item';
      const lineTotal = product.price * qty;

      item.innerHTML = `
        <div>
          <strong>${product.title}</strong>
          <div class="muted">${product.size} • ${money(product.price)} each</div>
          <div class="muted">Qty: ${qty}</div>
        </div>
        <div class="line-ctrl">
          <div>
            <div class="line-total">${money(lineTotal)}</div>
            <div class="muted" style="text-align:right">
              <button class="btn" type="button" data-dec style="padding:8px 10px; margin-right:6px">−</button>
              <button class="btn" type="button" data-inc style="padding:8px 10px">+</button>
              <button class="btn" type="button" data-remove style="padding:8px 10px; margin-left:6px">Remove</button>
            </div>
          </div>
        </div>
      `;

      item.querySelector('[data-dec]').addEventListener('click', () => {
        const current = state.cart.get(product.id) ?? 0;
        const nextQty = current - 1;
        if (nextQty <= 0) state.cart.delete(product.id);
        else state.cart.set(product.id, nextQty);
        renderCart();
      });
      item.querySelector('[data-inc]').addEventListener('click', () => {
        const current = state.cart.get(product.id) ?? 0;
        state.cart.set(product.id, current + 1);
        renderCart();
      });
      item.querySelector('[data-remove]').addEventListener('click', () => {
        state.cart.delete(product.id);
        renderCart();
      });

      els.cartItems.appendChild(item);
    }
  }

  function renderProducts() {
    els.productGrid.innerHTML = '';

    const visible = products.filter(p => {
      if (state.filter === 'all') return true;
      return p.category === state.filter;
    });

    for (const p of visible) {
      const node = els.productTemplate.content.cloneNode(true);
      const card = node.querySelector('.product-card');

      node.querySelector('[data-img]').style.background = `
        radial-gradient(80px 60px at 20% 25%, rgba(255,255,255,.24), rgba(255,255,255,0) 55%),
        linear-gradient(180deg, rgba(34,197,94,.18), rgba(34,197,94,.04))
      `;

      // Slight color variation based on imageVariant
      const img = node.querySelector('[data-img]');
      if (p.imageVariant === 2) {
        img.style.background = `radial-gradient(80px 60px at 20% 25%, rgba(255,255,255,.24), rgba(255,255,255,0) 55%),
          linear-gradient(180deg, rgba(245,158,11,.20), rgba(245,158,11,.05))`;
      } else if (p.imageVariant === 3) {
        img.style.background = `radial-gradient(80px 60px at 20% 25%, rgba(255,255,255,.24), rgba(255,255,255,0) 55%),
          linear-gradient(180deg, rgba(56,189,248,.20), rgba(56,189,248,.05))`;
      }

      node.querySelector('[data-tag]').textContent = p.tag;
      node.querySelector('[data-title]').textContent = p.title;
      node.querySelector('[data-desc]').textContent = p.desc;
      node.querySelector('[data-size]').textContent = p.size;
      node.querySelector('[data-price]').textContent = money(p.price);
      node.querySelector('[data-scent]').textContent = p.scent;

      const qtyValue = node.querySelector('[data-qty-value]');
      const minusBtn = node.querySelector('[data-qty-minus]');
      const plusBtn = node.querySelector('[data-qty-plus]');
      const addBtn = node.querySelector('[data-add]');

      let localQty = 1;
      qtyValue.textContent = String(localQty);

      function setLocalQty(n) {
        localQty = Math.max(1, Math.min(9, n));
        qtyValue.textContent = String(localQty);
      }

      minusBtn.addEventListener('click', () => setLocalQty(localQty - 1));
      plusBtn.addEventListener('click', () => setLocalQty(localQty + 1));

      addBtn.addEventListener('click', () => {
        const current = state.cart.get(p.id) ?? 0;
        state.cart.set(p.id, current + localQty);
        renderCart();
        setDrawerOpen(true);
      });

      els.productGrid.appendChild(node);
    }
  }

  function bindUI() {
    for (const btn of els.filterBtns) {
      btn.addEventListener('click', () => {
        els.filterBtns.forEach(b => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        state.filter = btn.getAttribute('data-filter');
        renderProducts();
      });
    }

    els.cartBtn.addEventListener('click', () => {
      renderCart();
      setDrawerOpen(true);
    });

    els.closeDrawer.addEventListener('click', () => setDrawerOpen(false));
    els.drawerOverlay.addEventListener('click', () => setDrawerOpen(false));

    els.clearCart.addEventListener('click', () => {
      state.cart.clear();
      renderCart();
    });

    els.checkoutBtn.addEventListener('click', () => {
      if (state.cart.size === 0) return;
      const subtotal = money(calcCartSubtotal());
      alert(`Checkout (demo)\n\nItems: ${cartCount()}\nSubtotal: ${subtotal}`);
      state.cart.clear();
      renderCart();
      setDrawerOpen(false);
    });

    // Contact form demo
    els.contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const form = new FormData(els.contactForm);
      const name = String(form.get('name') || '').trim();
      const email = String(form.get('email') || '').trim();

      els.formNote.textContent = `Thanks, ${name || 'friend'}! We’ll reach out at ${email || 'your email'} (demo).`;
      els.contactForm.reset();
    });

    // Footer year
    els.year.textContent = String(new Date().getFullYear());

    // Smooth scroll for buttons with hash
    document.querySelectorAll('a[href^="#"]').forEach(a => {
      a.addEventListener('click', (e) => {
        const href = a.getAttribute('href');
        if (!href || href === '#') return;
        const target = document.querySelector(href);
        if (!target) return;
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  }

  // Initial render
  renderProducts();
  renderCart();
  bindUI();
})();

