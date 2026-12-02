const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const SOURCE_DIRS = ['commands', 'events', 'handlers', 'services', 'utils', 'database'];

// L'option « ephemeral » est dépréciée dans discord.js : il faut utiliser « flags » à la place
test('le code ne contient plus l\'option dépréciée ephemeral', () => {
    const offenders = [];

    for (const dir of SOURCE_DIRS) {
        const dirPath = path.join(__dirname, '..', dir);
        if (!fs.existsSync(dirPath)) continue;

        for (const file of fs.readdirSync(dirPath).filter(f => f.endsWith('.js'))) {
            if (/ephemeral\s*:/.test(fs.readFileSync(path.join(dirPath, file), 'utf8'))) {
                offenders.push(`${dir}/${file}`);
            }
        }
    }

    assert.deepEqual(offenders, []);
});