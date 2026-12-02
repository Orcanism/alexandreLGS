// Avertissements émis par le client discord.js
module.exports = {
    name: 'warn',

    async execute(client, message) {
        console.warn('[client] Warning:', message);
    }
};