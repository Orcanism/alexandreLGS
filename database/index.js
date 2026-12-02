const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, '..', 'data', 'memberStats.sqlite');
const db = new Database(dbPath);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
    CREATE TABLE IF NOT EXISTS members (
        id TEXT PRIMARY KEY,
        username TEXT NOT NULL,
        messageCount INTEGER NOT NULL DEFAULT 0,
        firstJoinDate TEXT NOT NULL,
        birthday TEXT,
        lastMessage TEXT NOT NULL DEFAULT 'yousk2',
        sameMessageCount INTEGER NOT NULL DEFAULT 0,
        isInGuild INTEGER NOT NULL DEFAULT 1
            CHECK (isInGuild IN (0, 1))
    );
`);

const statements = {
    getMember: db.prepare(`
        SELECT * FROM members WHERE id = ?
    `),

    insertMember: db.prepare(`
        INSERT INTO members (
            id, username, messageCount, firstJoinDate,
            lastMessage, sameMessageCount, isInGuild
        )
        VALUES (?, ?, 0, ?, 'yousk2', 0, 1)
    `),

    markMemberInGuild: db.prepare(`
        UPDATE members SET isInGuild = 1 WHERE id = ?
    `),

    markMemberOutOfGuild: db.prepare(`
        UPDATE members SET isInGuild = 0 WHERE id = ?
    `),

    updateAntiSpam: db.prepare(`
        UPDATE members
        SET lastMessage = ?, sameMessageCount = ?
        WHERE id = ?
    `),

    incrementMessageStats: db.prepare(`
        UPDATE members
        SET messageCount = messageCount + ?, username = ?
        WHERE id = ?
    `),

    setBirthday: db.prepare(`
        INSERT INTO members (
            id, username, messageCount, firstJoinDate,
            birthday, lastMessage, sameMessageCount, isInGuild
        )
        VALUES (?, ?, 0, ?, ?, 'yousk2', 0, 1)
        ON CONFLICT(id) DO UPDATE SET birthday = excluded.birthday
    `),

    getLeaderboard: db.prepare(`
        SELECT username, messageCount
        FROM members
        ORDER BY messageCount DESC, username COLLATE NOCASE ASC
        LIMIT 4
    `),

    getBirthdays: db.prepare(`
        SELECT username, birthday
        FROM members
        WHERE substr(birthday, 1, 5) = ?
          AND isInGuild = 1
        ORDER BY username COLLATE NOCASE ASC
    `)
};

module.exports = { db, statements };