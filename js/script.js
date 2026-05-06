/* js/script.js */

/* Простой "корзинный" функционал, форма заказа и плавная прокрутка.
   Комментарии поясняют поведение. */

document.addEventListener('DOMContentLoaded', function () {
    function showNotification(text, type = "success") {
        const bg =
            type === "success"
                ? "linear-gradient(135deg, #2f855a, #276749)"
                : "linear-gradient(135deg, #c53030, #9b2c2c)";

        Toastify({
            text: text,
            duration: 3000,
            gravity: "top",
            position: "right",
            close: true,
            stopOnFocus: true,
            offset: {
                x: 25,
                y: 90
            },
            style: {
                background: bg,
                borderRadius: "12px",
                padding: "14px 22px",
                fontSize: "15px",
                fontWeight: "500",
                minWidth: "280px",
                boxShadow: "0 10px 30px rgba(0,0,0,.18)",
                position: "relative"
            }
        }).showToast();

        // декоративный треугольник
        const lastToast = document.querySelector(".toastify:last-child");
        if (lastToast) {
            lastToast.style.overflow = "visible";

            const arrow = document.createElement("div");
            arrow.style.position = "absolute";
            arrow.style.left = "-12px";
            arrow.style.top = "22px";
            arrow.style.width = "0";
            arrow.style.height = "0";
            arrow.style.borderTop = "10px solid transparent";
            arrow.style.borderBottom = "10px solid transparent";
            arrow.style.borderRight = "12px solid rgba(47,85,90,.95)";

            lastToast.appendChild(arrow);
        }
    }
    const CART_KEY = 'sushi_delivery_cart_v1';

  // Получаем корзину из localStorage или создаём пустую
  function getCart() {
    try {
      return JSON.parse(localStorage.getItem(CART_KEY)) || { count: 0, items: [] };
    } catch (e) {
      return { count: 0, items: [] };
    }
  }

  function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateCartBadges(cart.count);
    updateOrderBar(cart.count);
  }

  // Обновление бейджа корзины в шапке (оба варианта)
  function updateCartBadges(count) {
    const el1 = document.getElementById('cartCount');
    const el2 = document.getElementById('cartCount2');
    if (el1) el1.textContent = count;
    if (el2) el2.textContent = count;
    const barCount = document.getElementById('barCount');
    if (barCount) barCount.textContent = count;
  }

  // Показ/скрытие панели заказа
  function updateOrderBar(count) {
    const bar = document.getElementById('orderBar');
    if (!bar) return;
    if (count > 0) bar.classList.remove('d-none');
    else bar.classList.add('d-none');
  }

  // Инициализация
  const initialCart = getCart();
  updateCartBadges(initialCart.count);
  updateOrderBar(initialCart.count);

  // Обработчик добавления в корзину
    const buttons = document.querySelectorAll('.add-to-cart');

    if (buttons.length > 0) {
        buttons.forEach(btn => {
            btn.addEventListener('click', function (e) {
                e.preventDefault();

                const name = this.dataset.name || 'Товар';
                const price = parseFloat(this.dataset.price) || 0;

                const cart = getCart();
                cart.count += 1;
                cart.items.push({ name, price, addedAt: Date.now() });

                saveCart(cart);

                // Анимация кнопки
                this.classList.add('btn-active');
                setTimeout(() => this.classList.remove('btn-active'), 200);

                // Уведомление
                const short = `${name} добавлен(а) в корзину. Товаров: ${cart.count}`;

                
            });
        });
    }

  // Кнопки корзины — показать краткую сводку
  function showCartSummary() {
    const cart = getCart();
    if (cart.count === 0) {
      alert('Корзина пуста.');
      return;
    }
    const items = cart.items.map((i, idx) => `${idx+1}. ${i.name} — ${i.price}₽`).slice(-10).join('\n');
    const total = cart.items.reduce((s, i) => s + (i.price || 0), 0);
    alert(`Товаров: ${cart.count}\nСумма: ${total}₽\nПоследние позиции:\n${items}`);
  }

  document.querySelectorAll('#cartBtn, #cartBtn2').forEach(el => {
    el.addEventListener('click', function (e) {
      e.preventDefault();
      showCartSummary();
    });
  });

  // Очистка корзины
  const clearBtn = document.getElementById('clearCartBtn');
  if (clearBtn) clearBtn.addEventListener('click', function () {
    if (!confirm('Очистить корзину?')) return;
    const empty = { count: 0, items: [] };
    saveCart(empty);
  });

  // Открытие модального окна оформления заказа
  const orderModalEl = document.getElementById('orderModal');
  const orderModal = orderModalEl ? new bootstrap.Modal(orderModalEl) : null;
  const successModalEl = document.getElementById('successModal');
  const successModal = successModalEl ? new bootstrap.Modal(successModalEl) : null;
  const openOrderBtn = document.getElementById('openOrderBtn');

  function fillOrderSummary() {
    const cart = getCart();
    const summaryEl = document.getElementById('orderSummary');
    if (!summaryEl) return;
    if (cart.count === 0) {
      summaryEl.textContent = 'Корзина пуста.';
      return;
    }
    const total = cart.items.reduce((s, i) => s + (i.price || 0), 0);
    const last = cart.items.slice(-5).map(i => `${i.name} — ${i.price}₽`).join('; ');
    summaryEl.textContent = `Товаров: ${cart.count}. Сумма: ${total}₽. Последние: ${last}`;
  }

  if (openOrderBtn && orderModal) {
    openOrderBtn.addEventListener('click', function (e) {
      const cart = getCart();
      if (cart.count === 0) { alert('Добавьте товары в корзину прежде чем оформлять заказ.'); return; }
      fillOrderSummary();
      orderModal.show();
    });
  }

  // Также открыть модал при клике на мобильную панель (если не видна)
  document.querySelectorAll('.open-order-modal').forEach(el => {
    el.addEventListener('click', function (e) {
      e.preventDefault();
      const cart = getCart();
      if (cart.count === 0) { alert('Корзина пуста.'); return; }
      fillOrderSummary();
      if (orderModal) orderModal.show();
    });
  });

  // Обработка формы заказа
  const orderForm = document.getElementById('orderForm');
  if (orderForm) {
    orderForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const cart = getCart();
      if (cart.count === 0) {
        alert('Корзина пуста. Добавьте товары.');
        return;
      }
      // Простая валидация (HTML валидирует большинство полей)
      const formData = new FormData(orderForm);
      const payload = {
        name: formData.get('name'),
        phone: formData.get('phone'),
        address: formData.get('address'),
        time: formData.get('time'),
        comment: formData.get('comment'),
        cartSummary: { ...cart }
      };

      // В учебном проекте мы просто симулируем отправку:
      console.log('Order payload:', payload);

      // Показ уведомления об успешном оформлении
        const orderNumber = Math.floor(1000000 + Math.random() * 9000000);

        document.getElementById("orderNumber").textContent = "#" + orderNumber;

        if (orderModal) orderModal.hide();

        setTimeout(() => {
            if (successModal) successModal.show();
        }, 300);

        saveCart({ count: 0, items: [] });
        orderForm.reset();
        
    });
  }

  // Плавная прокрутка для внутренних ссылок с классом .smooth-scroll
  document.querySelectorAll('a.smooth-scroll').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (!href || href.charAt(0) !== '#') return;
      e.preventDefault();
      const target = document.querySelector(href);
      if (!target) return;
      const headerOffset = 72;
      const elementPosition = target.getBoundingClientRect().top + window.pageYOffset;
      const offsetPosition = elementPosition - headerOffset;
      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth"
      });
    });
  });

  // Обновляем счетчик когда изменяется localStorage (для нескольких вкладок)
  window.addEventListener('storage', function (e) {
    if (e.key === CART_KEY) {
      try {
        const newCart = JSON.parse(e.newValue) || { count: 0 };
        updateCartBadges(newCart.count);
        updateOrderBar(newCart.count);
      } catch (err) { /* noop */ }
    }
  });

});