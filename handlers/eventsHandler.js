const fs = require('fs');
const path = require('path');

// Charge chaque fichier de events/ et l'écoute sur le client
module.exports = client => {
    const eventsPath = path.join(__dirname, '..', 'events');

    fs.readdirSync(eventsPath).filter(f => f.endsWith('.js')).forEach(file => {
        const event = require(path.join(eventsPath, file));
        if (!event.name || typeof event.name !== 'string') throw new TypeError(file);
        client.on(event.name, async (...args) => {
            try {
                await event.execute(client, ...args);
            }
            catch (error) {
                console.error(`[${event.name}] Unhandled error:`, error);
            }
        });
        console.log(`${file} loaded !`);
    });
};