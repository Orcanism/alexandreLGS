// Erreurs émises par le client discord.js (sans écouteur, Node arrêterait le bot)
module.exports = {
    name: 'error',

    async execute(client, error) {
        console.error('[client] Error:', error);
    }
};