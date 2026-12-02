const fs = require('fs');
const path = require('path');

// Charge chaque fichier de commands/ dans client.commands
module.exports = client => {
    const commandsPath = path.join(__dirname, '..', 'commands');

    fs.readdirSync(commandsPath).filter(f => f.endsWith('.js')).forEach(file => {
        const command = require(path.join(commandsPath, file));
        if (!command.name || typeof command.name !== 'string') throw new TypeError(file);
        client.commands.set(command.name, command);
        console.log(`${file} loaded !`);
    });
};