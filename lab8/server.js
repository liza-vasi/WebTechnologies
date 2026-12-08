const express = require('express');
const db = require('./database');

const app = express();
const PORT = 3001;

app.use(express.json());
app.use(express.static('public'));

// Получение результатов
app.get('/api/results', (req, res) => {
    const sport = req.query.sport;

    let results;

    if (sport) {
        results = db.prepare(`
            SELECT * FROM results
            WHERE sport = ?
            ORDER BY date DESC
        `).all(sport);
    } else {
        results = db.prepare(`
            SELECT * FROM results
            ORDER BY date DESC
        `).all();
    }

    res.json(results);
});
function validateResult(sport, metric, value, date) {
    return typeof sport === 'string' &&
        sport.trim() !== '' &&
        ['distance', 'time', 'weight'].includes(metric) &&
        typeof value === 'number' &&
        Number.isFinite(value) &&
        value > 0 &&
        typeof date === 'string' &&
        date.trim() !== '';
}
app.post('/api/results', (req, res) => {
    const { sport, metric, value, date } = req.body;

    if (!validateResult(sport, metric, value, date)) {
        return res.status(400).json({
            error: 'Некорректные данные'
        });
    }

    const result = db.prepare(`
        INSERT INTO results (sport, metric, value, date)
        VALUES (?, ?, ?, ?)
    `).run(sport, metric, value, date);

    res.status(201).json({
        id: result.lastInsertRowid,
        message: 'Результат добавлен'
    });
});
app.put('/api/results/:id', (req, res) => {
    const id = req.params.id;
    const { sport, metric, value, date } = req.body;

    if (!validateResult(sport, metric, value, date)) {
        return res.status(400).json({
            error: 'Некорректные данные'
        });
    }

    const result = db.prepare(`
        UPDATE results
        SET sport = ?, metric = ?, value = ?, date = ?
        WHERE id = ?
    `).run(sport, metric, value, date, id);

    if (result.changes === 0) {
        return res.status(404).json({
            error: 'Результат не найден'
        });
    }

    res.json({
        message: 'Результат обновлён'
    });
});
app.delete('/api/results/:id', (req, res) => {
    const id = req.params.id;

    const result = db.prepare(`
        DELETE FROM results
        WHERE id = ?
    `).run(id);

    if (result.changes === 0) {
        return res.status(404).json({
            error: 'Результат не найден'
        });
    }

    res.json({
        message: 'Результат удалён'
    });
});
app.get('/api/records', (req, res) => {
    const records = db.prepare(`
        SELECT sport, metric,
            CASE
                WHEN metric = 'time' THEN MIN(value)
                ELSE MAX(value)
            END AS best_value
        FROM results
        GROUP BY sport, metric
    `).all();

    res.json(records);
});
app.get('/api/dynamics', (req, res) => {
    const { sport, metric } = req.query;

    const results = db.prepare(`
        SELECT date, value
        FROM results
        WHERE sport = ? AND metric = ?
        ORDER BY date ASC
    `).all(sport, metric);

    res.json(results);
});
app.listen(PORT, () => {
    console.log(`Сервер запущен: http://localhost:${PORT}`);
});