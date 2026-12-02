const fs = require('fs');
const path = require('path');

// Charge chaque fichier de events/ et l'écoute sur le client
module.exports = client => {
    const eventsPath = path.join(__dirname, '..', 'events');

    fs.readdirSync(eventsPath).filter(f => f.endsWith('.js')).forEach(file => {
        const event = require(path.join(eventsPath, file));
        if (!event.name || typeof event.name !== 'string') throw new TypeError(file);
        client.on(event.name, (...args) => event.execute(client, ...args));
        console.log(`${file} loaded !`);
    });
};