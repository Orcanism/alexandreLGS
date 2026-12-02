const Discord = require('discord.js');

// Codes d'erreur Discord à ne pas signaler à l'utilisateur :
// 10062 = interaction expirée (plus de 3 s), 40060 = interaction déjà acquittée
const IGNORED_ERROR_CODES = new Set([10062, 40060]);

// Journalise l'erreur et prévient l'utilisateur sans jamais planter le bot
async function handleInteractionError(interaction, error, context = 'interaction') {
    console.error(`[${context}] Error for user ${interaction.user?.id}:`, error);

    if (IGNORED_ERROR_CODES.has(error?.code)) return;

    const response = {
        content: 'Une erreur est survenue, réessaie dans un instant.',
        flags: Discord.MessageFlags.Ephemeral
    };

    try {
        if (interaction.replied || interaction.deferred) {
            await interaction.followUp(response);
        }
        else {
            await interaction.reply(response);
        }
    }
    catch (replyError) {
        console.error(`[${context}] Unable to notify the user:`, replyError);
    }
}

module.exports = { handleInteractionError };