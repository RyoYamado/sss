// ==================== МОБИЛЬНОЕ МЕНЮ ==================== 
document.addEventListener('DOMContentLoaded', function() {
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.getElementById('navMenu');

    // Переключение меню
    if (navToggle) {
        navToggle.addEventListener('click', function() {
            navMenu.classList.toggle('active');
        });
    }

    // Закрытие меню при клике на ссылку
    const navLinks = document.querySelectorAll('.nav-menu a');
    navLinks.forEach(link => {
        link.addEventListener('click', function() {
            navMenu.classList.remove('active');
        });
    });

    // ==================== ФИЛЬТРАЦИЯ МЕНЮ ====================
    const filterButtons = document.querySelectorAll('.filter-btn');
    const menuItems = document.querySelectorAll('.menu-item');

    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Удалить активный класс со всех кнопок
            filterButtons.forEach(btn => btn.classList.remove('active'));
            // Добавить активный класс на текущую кнопку
            this.classList.add('active');

            const filterValue = this.getAttribute('data-filter');

            menuItems.forEach(item => {
                if (filterValue === 'all') {
                    item.style.display = 'block';
                    setTimeout(() => item.style.opacity = '1', 10);
                } else {
                    if (item.getAttribute('data-category') === filterValue) {
                        item.style.display = 'block';
                        setTimeout(() => item.style.opacity = '1', 10);
                    } else {
                        item.style.opacity = '0';
                        setTimeout(() => item.style.display = 'none', 300);
                    }
                }
            });
        });
    });

    // ==================== КОРЗИНА ТОВАРОВ ====================
    let cart = JSON.parse(localStorage.getItem('cart')) || [];

    // Функция добавления товара в корзину
    function addToCart(name, price) {
        const existingItem = cart.find(item => item.name === name);
        
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({
                name: name,
                price: parseFloat(price),
                quantity: 1
            });
        }
        
        saveCart();
        updateCartDisplay();
        showNotification(`${name} добавлено в корзину!`);
    }

    // Обработка кнопок "Добавить в корзину"
    const addButtons = document.querySelectorAll('.btn-add');
    addButtons.forEach(button => {
        button.addEventListener('click', function() {
            const name = this.getAttribute('data-name');
            const price = this.getAttribute('data-price');
            addToCart(name, price);
        });
    });

    // Функция сохранения корзины
    function saveCart() {
        localStorage.setItem('cart', JSON.stringify(cart));
    }

    // Функция обновления отображения корзины
    function updateCartDisplay() {
        const cartItemsContainer = document.getElementById('cartItems');
        const subtotal = document.getElementById('subtotal');
        const total = document.getElementById('total');

        if (!cartItemsContainer) return;

        cartItemsContainer.innerHTML = '';

        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<p class="empty-cart">Корзина пуста</p>';
            if (subtotal) subtotal.textContent = '0 ₽';
            if (total) total.textContent = '200 ₽';
            return;
        }

        let totalPrice = 0;

        cart.forEach((item, index) => {
            const itemTotal = item.price * item.quantity;
            totalPrice += itemTotal;

            const cartItem = document.createElement('div');
            cartItem.className = 'cart-item';
            cartItem.innerHTML = `
                <div class="item-name">
                    <strong>${item.name}</strong><br>
                    <span style="color: #7f8c8d; font-size: 0.9rem;">${item.price} ₽ за шт.</span>
                </div>
                <div class="item-controls">
                    <button onclick="decreaseQuantity(${index})">−</button>
                    <span class="item-quantity">${item.quantity}</span>
                    <button onclick="increaseQuantity(${index})">+</button>
                </div>
                <div class="item-price">${itemTotal} ₽</div>
                <span class="remove-btn" onclick="removeFromCart(${index})">✕</span>
            `;
            cartItemsContainer.appendChild(cartItem);
        });

        const deliveryPrice = 200;
        const finalTotal = totalPrice + deliveryPrice;

        if (subtotal) subtotal.textContent = totalPrice + ' ₽';
        if (total) total.textContent = finalTotal + ' ₽';
    }

    // Глобальные функции для управления корзиной
    window.increaseQuantity = function(index) {
        cart[index].quantity += 1;
        saveCart();
        updateCartDisplay();
    };

    window.decreaseQuantity = function(index) {
        if (cart[index].quantity > 1) {
            cart[index].quantity -= 1;
        } else {
            cart.splice(index, 1);
        }
        saveCart();
        updateCartDisplay();
    };

    window.removeFromCart = function(index) {
        cart.splice(index, 1);
        saveCart();
        updateCartDisplay();
        showNotification('Товар удалён из корзины');
    };

    // Очистка корзины
    const clearCartBtn = document.getElementById('clearCart');
    if (clearCartBtn) {
        clearCartBtn.addEventListener('click', function() {
            if (confirm('Вы уверены, что хотите очистить корзину?')) {
                cart = [];
                saveCart();
                updateCartDisplay();
                showNotification('Корзина очищена');
            }
        });
    }

    // ==================== ФОРМА ЗАКАЗА ====================
    const orderForm = document.getElementById('orderForm');
    if (orderForm) {
        orderForm.addEventListener('submit', function(e) {
            e.preventDefault();

            if (cart.length === 0) {
                showNotification('Корзина пуста! Добавьте товары перед оформлением заказа.', 'error');
                return;
            }

            // Получение данных формы
            const fullname = document.getElementById('fullname').value;
            const phone = document.getElementById('phone').value;
            const email = document.getElementById('email').value;
            const address = document.getElementById('address').value;
            const city = document.getElementById('city').value;
            const comments = document.getElementById('comments').value;
            const paymentMethod = document.getElementById('paymentMethod').value;

            // Валидация
            if (!fullname || !phone || !address || !paymentMethod) {
                showNotification('Пожалуйста, заполните все обязательные поля!', 'error');
                return;
            }

            // Генерация номера заказа
            const orderNumber = '#' + Math.floor(Math.random() * 100000);

            // Сохранение заказа
            const order = {
                orderNumber: orderNumber,
                items: cart,
                customer: {
                    fullname: fullname,
                    phone: phone,
                    email: email,
                    address: address,
                    city: city,
                    comments: comments,
                    paymentMethod: paymentMethod
                },
                total: cart.reduce((sum, item) => sum + (item.price * item.quantity), 0) + 200,
                date: new Date().toLocaleString('ru-RU')
            };

            // Сохранение в localStorage
            let orders = JSON.parse(localStorage.getItem('orders')) || [];
            orders.push(order);
            localStorage.setItem('orders', JSON.stringify(orders));

            // Очистка корзины
            cart = [];
            saveCart();
            updateCartDisplay();

            // Показ модального окна
            showOrderSuccess(orderNumber);

            // Очистка формы
            orderForm.reset();
        });
    }

    // ==================== ФОРМА ОБРАТНОЙ СВЯЗИ ====================
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();

            const name = document.getElementById('contactName').value;
            const phone = document.getElementById('contactPhone').value;
            const email = document.getElementById('contactEmail').value;
            const subject = document.getElementById('contactSubject').value;
            const message = document.getElementById('contactMessage').value;

            // Сохранение в localStorage
            let messages = JSON.parse(localStorage.getItem('contactMessages')) || [];
            messages.push({
                name: name,
                phone: phone,
                email: email,
                subject: subject,
                message: message,
                date: new Date().toLocaleString('ru-RU')
            });
            localStorage.setItem('contactMessages', JSON.stringify(messages));

            showNotification('Спасибо! Ваше сообщение отправлено. Мы свяжемся с вами в ближайшее время!');
            contactForm.reset();
        });
    }

    // ==================== ФУНКЦИИ МОДАЛЬНЫХ ОКОН ====================
    window.showOrderSuccess = function(orderNumber) {
        const modal = document.getElementById('successModal');
        const orderNumberEl = document.getElementById('orderNumber');
        
        if (modal && orderNumberEl) {
            orderNumberEl.textContent = orderNumber;
            modal.classList.add('show');

            setTimeout(closeModal, 5000);
        }
    };

    window.closeModal = function() {
        const modal = document.getElementById('successModal');
        if (modal) {
            modal.classList.remove('show');
        }
    };

    // ==================== УВЕДОМЛЕНИЯ ====================
    function showNotification(message, type = 'success') {
        // Создание контейнера для уведомлений
        let notificationContainer = document.getElementById('notificationContainer');
        if (!notificationContainer) {
            notificationContainer = document.createElement('div');
            notificationContainer.id = 'notificationContainer';
            notificationContainer.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                z-index: 3000;
            `;
            document.body.appendChild(notificationContainer);
        }

        // Создание уведомления
        const notification = document.createElement('div');
        notification.style.cssText = `
            background: ${type === 'success' ? '#27ae60' : '#e74c3c'};
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 5px;
            margin-bottom: 10px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.2);
            animation: slideInRight 0.3s ease;
        `;
        notification.textContent = message;
        notificationContainer.appendChild(notification);

        // Удаление уведомления через 3 секунды
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    // Добавление стилей для анимации
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideInRight {
            from {
                transform: translateX(400px);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }

        @keyframes slideOutRight {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(400px);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);

    // ==================== ИНИЦИАЛИЗАЦИЯ ====================
    updateCartDisplay();

    // Закрытие модального окна при клике вне его
    const modal = document.getElementById('successModal');
    if (modal) {
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                closeModal();
            }
        });
    }
});

// ==================== ПЛАВНАЯ ПРОКРУТКА ====================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth'
            });
        }
    });
});
