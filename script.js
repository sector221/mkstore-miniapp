// Инициализация Telegram Web App
const tg = window.Telegram.WebApp;
tg.expand(); // Разворачиваем на весь экран

// Получаем данные пользователя
const user = tg.initDataUnsafe?.user;
const isAdmin = [8462928627].includes(user?.id); // ID админа из бота

// Состояние приложения
let currentPage = 'catalog';
let accounts = [];
let userOrders = [];

// Элементы DOM
const sidebar = document.getElementById('sidebar');
const menuToggle = document.getElementById('menuToggle');
const closeMenu = document.getElementById('closeMenu');
const menuItems = document.querySelectorAll('.menu-item');
const pages = document.querySelectorAll('.page');
const adminMenuItem = document.getElementById('adminMenuItem');

// Показываем админ-меню если пользователь админ
if (isAdmin) {
    adminMenuItem.style.display = 'flex';
}

// Обработчики меню
menuToggle.addEventListener('click', () => {
    sidebar.classList.add('active');
});

closeMenu.addEventListener('click', () => {
    sidebar.classList.remove('active');
});

// Переключение страниц
menuItems.forEach(item => {
    item.addEventListener('click', (e) => {
        const page = e.currentTarget.dataset.page;
        
        // Обновляем активное меню
        menuItems.forEach(m => m.classList.remove('active'));
        e.currentTarget.classList.add('active');
        
        // Переключаем страницу
        pages.forEach(p => p.classList.remove('active'));
        document.getElementById(`${page}Page`).classList.add('active');
        
        // Закрываем меню
        sidebar.classList.remove('active');
        
        // Загружаем данные для страницы
        if (page === 'catalog') loadCatalog();
        if (page === 'orders') loadOrders();
        if (page === 'admin' && isAdmin) loadAdminPanel();
    });
});

// Загрузка каталога
async function loadCatalog() {
    const list = document.getElementById('accountsList');
    list.innerHTML = '<div class="loading">Загрузка...</div>';
    
    accounts = await API.getAccounts();
    
    if (accounts.length === 0) {
        list.innerHTML = '<div class="loading">Нет доступных аккаунтов</div>';
        return;
    }
    
    list.innerHTML = accounts.map(account => `
        <div class="account-card">
            <div class="account-title">${account.name}</div>
            <div class="account-price">${account.price} ₽</div>
            <div class="account-desc">${account.description}</div>
            <div class="account-actions">
                <button class="btn btn-primary buy-btn" data-id="${account.id}">
                    Купить
                </button>
            </div>
        </div>
    `).join('');
    
    // Обработчики покупки
    document.querySelectorAll('.buy-btn').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            const accountId = e.target.dataset.id;
            showConfirm(
                'Подтверждение покупки',
                'Вы уверены, что хотите купить этот аккаунт?',
                async () => {
                    const result = await API.buyAccount(accountId, user?.id);
                    if (result.success) {
                        showNotification('Успех!', `Заказ №${result.order_id} создан! Ожидайте ссылку на оплату.`);
                        loadCatalog(); // Обновляем каталог
                    }
                }
            );
        });
    });
}

// Загрузка заказов
async function loadOrders() {
    const list = document.getElementById('ordersList');
    list.innerHTML = '<div class="loading">Загрузка...</div>';
    
    userOrders = await API.getUserOrders(user?.id);
    
    if (userOrders.length === 0) {
        list.innerHTML = '<div class="loading">У вас пока нет заказов</div>';
        return;
    }
    
    const statusMap = {
        'pending_payment': { text: 'Ожидает ссылку', class: 'status-pending' },
        'waiting_payment': { text: 'Ожидает оплаты', class: 'status-waiting' },
        'paid': { text: 'Оплачен', class: 'status-paid' },
        'data_sent': { text: 'Данные отправлены', class: 'status-sent' },
        'completed': { text: 'Завершен', class: 'status-completed' }
    };
    
    list.innerHTML = userOrders.map(order => {
        const status = statusMap[order.status] || { text: order.status, class: '' };
        return `
            <div class="order-card">
                <div class="order-header">
                    <span class="order-number">Заказ №${order.id}</span>
                    <span class="order-status ${status.class}">${status.text}</span>
                </div>
                <div>${order.name}</div>
                <div>${order.price} ₽</div>
                <div>${new Date(order.created_at).toLocaleDateString()}</div>
            </div>
        `;
    }).join('');
}

// Загрузка админ панели
async function loadAdminPanel() {
    if (!isAdmin) return;
    
    // Загружаем статистику
    const stats = await API.getStats();
    document.getElementById('statAvailable').textContent = stats.available;
    document.getElementById('statSold').textContent = stats.sold;
    document.getElementById('statOrders').textContent = stats.orders;
    document.getElementById('statEarned').textContent = stats.earned + '₽';
    
    // Загружаем список аккаунтов
    const accounts = await API.getAccounts();
    const adminList = document.getElementById('adminAccountsList');
    
    adminList.innerHTML = accounts.map(account => `
        <div class="account-card">
            <div class="account-title">${account.name}</div>
            <div class="account-price">${account.price} ₽</div>
            <div class="account-desc">${account.description}</div>
            <div class="account-actions">
                <button class="btn btn-cancel delete-account" data-id="${account.id}">
                    Удалить
                </button>
            </div>
        </div>
    `).join('');
    
    // Обработчики удаления
    document.querySelectorAll('.delete-account').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            const accountId = e.target.dataset.id;
            showConfirm(
                'Удаление аккаунта',
                'Вы уверены, что хотите удалить этот аккаунт?',
                async () => {
                    await API.deleteAccount(accountId);
                    loadAdminPanel();
                    showNotification('Успех!', 'Аккаунт удален');
                }
            );
        });
    });
}

// Обработчики для админ-панели
document.getElementById('addAccountBtn')?.addEventListener('click', () => {
    document.getElementById('addForm').style.display = 'block';
});

document.getElementById('cancelAddBtn')?.addEventListener('click', () => {
    document.getElementById('addForm').style.display = 'none';
    document.getElementById('accountName').value = '';
    document.getElementById('accountPrice').value = '';
    document.getElementById('accountDesc').value = '';
});

document.getElementById('saveAccountBtn')?.addEventListener('click', async () => {
    const name = document.getElementById('accountName').value;
    const price = document.getElementById('accountPrice').value;
    const desc = document.getElementById('accountDesc').value;
    
    if (!name || !price || !desc) {
        showNotification('Ошибка', 'Заполните все поля');
        return;
    }
    
    await API.addAccount({ name, price: parseInt(price), description: desc });
    
    document.getElementById('addForm').style.display = 'none';
    document.getElementById('accountName').value = '';
    document.getElementById('accountPrice').value = '';
    document.getElementById('accountDesc').value = '';
    
    loadAdminPanel();
    showNotification('Успех!', 'Аккаунт добавлен');
});

document.getElementById('refreshStatsBtn')?.addEventListener('click', loadAdminPanel);

// Модальное окно подтверждения
const confirmModal = document.getElementById('confirmModal');
const modalTitle = document.getElementById('modalTitle');
const modalMessage = document.getElementById('modalMessage');
const modalConfirm = document.getElementById('modalConfirm');
const modalCancel = document.getElementById('modalCancel');

function showConfirm(title, message, onConfirm) {
    modalTitle.textContent = title;
    modalMessage.textContent = message;
    confirmModal.classList.add('active');
    
    const handleConfirm = () => {
        onConfirm();
        confirmModal.classList.remove('active');
        modalConfirm.removeEventListener('click', handleConfirm);
        modalCancel.removeEventListener('click', handleCancel);
    };
    
    const handleCancel = () => {
        confirmModal.classList.remove('active');
        modalConfirm.removeEventListener('click', handleConfirm);
        modalCancel.removeEventListener('click', handleCancel);
    };
    
    modalConfirm.addEventListener('click', handleConfirm);
    modalCancel.addEventListener('click', handleCancel);
}

// Модальное окно уведомлений
const notifyModal = document.getElementById('notificationModal');
const notifyTitle = document.getElementById('notifyTitle');
const notifyMessage = document.getElementById('notifyMessage');
const notifyClose = document.getElementById('notifyClose');

function showNotification(title, message) {
    notifyTitle.textContent = title;
    notifyMessage.textContent = message;
    notifyModal.classList.add('active');
}

notifyClose.addEventListener('click', () => {
    notifyModal.classList.remove('active');
});

// Загружаем каталог при старте
loadCatalog();

// Обработка закрытия приложения
tg.onEvent('mainButtonClicked', () => {
    tg.close();
});

// Устанавливаем основную кнопку
tg.MainButton.setText('Закрыть');
tg.MainButton.show();