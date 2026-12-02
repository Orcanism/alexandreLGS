// Gestion du processus : erreurs globales et arrêt propre (PM2 envoie SIGINT puis SIGTERM)
module.exports = (client, db, proc = process) => {
    // Une promesse rejetée non gérée est journalisée, le bot continue de fonctionner
    proc.on('unhandledRejection', reason => {
        console.error('[process] Unhandled rejection:', reason);
    });

    // Une exception non gérée laisse le processus dans un état incertain : on journalise puis on quitte (PM2 relance)
    proc.on('uncaughtException', error => {
        console.error('[process] Uncaught exception:', error);
        proc.exit(1);
    });

    let shuttingDown = false;

    async function shutdown(signal) {
        if (shuttingDown) return;
        shuttingDown = true;

        console.log(`[process] ${signal} received, shutting down...`);

        let exitCode = 0;

        try {
            await client.destroy();
            db.close();
        }
        catch (error) {
            console.error('[process] Error during shutdown:', error);
            exitCode = 1;
        }

        proc.exit(exitCode);
    }

    proc.on('SIGINT', () => shutdown('SIGINT'));
    proc.on('SIGTERM', () => shutdown('SIGTERM'));
};