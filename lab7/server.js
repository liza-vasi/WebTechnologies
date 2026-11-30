const express = require('express');

const {
    getSubscriptions,
    createSubscription,
    updateSubscription,
    deleteSubscription
} = require('./database');

const app = express();
const PORT = 3000;

app.use(express.json());

app.get('/api/subscriptions', (req, res) => {
    const is_active = req.query.is_active === 'true';

    const subscriptions = getSubscriptions(is_active);

    res.json(subscriptions);
});
app.post('/api/subscriptions', (req, res) => {
    const { user_id, plan_type, start_date } = req.body || {};

    if (!Number.isInteger(user_id) || user_id <= 0 ||
        typeof plan_type !== 'string' || !plan_type.trim()) {
        return res.status(400).json({
            error: 'Некорректные данные'
        });
    }

    const date = new Date(start_date);

    if (typeof start_date !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(start_date) ||
        isNaN(date.getTime()) ||
        date.toISOString().slice(0, 10) !== start_date) {
        return res.status(400).json({
            error: 'Некорректная дата'
        });
    }

    const result = createSubscription(
        user_id, plan_type, start_date
    );

    res.status(201).json({
        id: result.lastInsertRowid,
        message: 'Подписка создана'
    });
});
app.put('/api/subscriptions/:id', (req, res) => {
    const id = Number(req.params.id);
    const { is_active } = req.body || {};

    if (typeof is_active !== 'boolean') {
        return res.status(400).json({
            error: 'Некорректный статус'
        });
    }

    const result = updateSubscription(id, Number(is_active));

    if (result.changes === 0) {
        return res.status(404).json({
            error: 'Подписка не найдена'
        });
    }

    res.json({
        message: 'Подписка обновлена'
    });
});
app.delete('/api/subscriptions/:id', (req, res) => {
    const id = Number(req.params.id);

    const result = deleteSubscription(id);

    if (result.changes === 0) {
        return res.status(404).json({
            error: 'Подписка не найдена'
        });
    }

    res.json({
        message: 'Подписка удалена'
    });
});
app.listen(PORT, () => {
    console.log(`Сервер запущен: http://localhost:${PORT}`);
});