// API для связи с ботом
const API = {
    // Получить аккаунты
    getAccounts: async () => {
        return new Promise((resolve) => {
            // Отправляем запрос в бот
            Telegram.WebApp.sendData(JSON.stringify({
                action: 'get_accounts'
            }));
            
            // Ждем ответ (в реальности нужно через колбэк)
            setTimeout(() => {
                resolve([
                    { id: 1, name: 'Telegram Premium 2024', price: 500, description: 'Аккаунт 2020 года, Premium', status: 'available' },
                    { id: 2, name: 'Telegram старый аккаунт', price: 300, description: 'Аккаунт 2018 года', status: 'available' }
                ]);
            }, 500);
        });
    },

    // Получить заказы пользователя
    getUserOrders: async (userId) => {
        return new Promise((resolve) => {
            Telegram.WebApp.sendData(JSON.stringify({
                action: 'get_orders',
                user_id: userId
            }));
            
            setTimeout(() => {
                resolve([]);
            }, 500);
        });
    },

    // Купить аккаунт
    buyAccount: async (accountId, userId) => {
        return new Promise((resolve) => {
            Telegram.WebApp.sendData(JSON.stringify({
                action: 'buy',
                account_id: accountId,
                user_id: userId
            }));
            
            setTimeout(() => {
                resolve({ success: true, order_id: Math.floor(Math.random() * 1000) });
            }, 500);
        });
    },

    // Для админа: добавить аккаунт
    addAccount: async (accountData) => {
        return new Promise((resolve) => {
            Telegram.WebApp.sendData(JSON.stringify({
                action: 'add_account',
                ...accountData
            }));
            
            setTimeout(() => {
                resolve({ success: true });
            }, 500);
        });
    },

    // Для админа: удалить аккаунт
    deleteAccount: async (accountId) => {
        return new Promise((resolve) => {
            Telegram.WebApp.sendData(JSON.stringify({
                action: 'delete_account',
                account_id: accountId
            }));
            
            setTimeout(() => {
                resolve({ success: true });
            }, 500);
        });
    },

    // Для админа: получить статистику
    getStats: async () => {
        return new Promise((resolve) => {
            Telegram.WebApp.sendData(JSON.stringify({
                action: 'get_stats'
            }));
            
            setTimeout(() => {
                resolve({
                    available: 10,
                    sold: 5,
                    orders: 8,
                    earned: 2500
                });
            }, 500);
        });
    }
};