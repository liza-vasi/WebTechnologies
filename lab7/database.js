const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync('subscriptions.db');


db.exec(`
    CREATE TABLE IF NOT EXISTS subscriptions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        plan_type TEXT NOT NULL,
        start_date TEXT NOT NULL,
        is_active BOOLEAN DEFAULT 1,
        end_date TEXT
    )
`);

function getSubscriptions(is_active) {
    if (is_active === true) {
        return db.prepare(`
            SELECT * FROM subscriptions
            WHERE is_active = 1
            ORDER BY start_date DESC
        `).all();
    }

    return db.prepare(`
        SELECT * FROM subscriptions
        ORDER BY start_date DESC
    `).all();
}

function createSubscription(user_id, plan_type, start_date) {
    return db.prepare(`
        INSERT INTO subscriptions
        (user_id, plan_type, start_date)
        VALUES (?, ?, ?)
    `).run(user_id, plan_type, start_date);
}
function updateSubscription(id, is_active) {
    return db.prepare(`
        UPDATE subscriptions
        SET is_active = ?,
            end_date = CASE
                WHEN ? = 0 THEN CURRENT_TIMESTAMP
                ELSE NULL
            END
        WHERE id = ?
    `).run(is_active, is_active, id);
}
function deleteSubscription(id) {
    return db.prepare(`
        DELETE FROM subscriptions
        WHERE id = ?
    `).run(id);
}
module.exports = {
    getSubscriptions,
    createSubscription,
    updateSubscription,
    deleteSubscription
};