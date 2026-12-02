const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const commandsHandler = require('../handlers/commandsHanlder');
const { buildSlashCommand } = require('../handlers/slashCommandsHanlder');

const commandsPath = path.join(__dirname, '..', 'commands');
const commandFiles = fs.readdirSync(commandsPath).filter(f => f.endsWith('.js'));

describe('handlers/commandsHanlder', () => {
    it('charge toutes les commandes du dossier commands/', (t) => {
        t.mock.method(console, 'log', () => {});
        const client = { commands: new Map() };

        commandsHandler(client);

        assert.deepEqual(
            [...client.commands.keys()].sort(),
            commandFiles.map(f => f.slice(0, -3)).sort()
        );
    });
});

describe('contrat des commandes', () => {
    for (const file of commandFiles) {
        const name = file.slice(0, -3);

        it(`${name} : nom = nom du fichier, description, run et définition slash valides`, () => {
            const command = require(path.join(commandsPath, file));

            // interactionCreate charge la commande à partir de son nom : il doit être identique au fichier
            assert.equal(command.name, name);
            assert.equal(typeof command.description, 'string');
            assert.ok(command.description.length >= 1 && command.description.length <= 100);
            assert.equal(typeof command.run, 'function');

            // Le constructeur de Discord lève une erreur si le nom, la description ou une option est invalide
            assert.doesNotThrow(() => buildSlashCommand(command).toJSON());
        });
    }
});

describe('handlers/slashCommandsHanlder : buildSlashCommand', () => {
    it('inclut les options, interdit les MP et ne restreint pas les permissions', () => {
        const json = buildSlashCommand(require('../commands/papagei')).toJSON();

        assert.equal(json.name, 'papagei');
        assert.equal(json.dm_permission, false);
        assert.equal(json.default_member_permissions, null);
        assert.equal(json.options.length, 1);
        assert.equal(json.options[0].name, 'phrase');
        assert.equal(json.options[0].required, true);
    });

    it('commande sans option : aucune option dans la définition', () => {
        const json = buildSlashCommand(require('../commands/ping')).toJSON();

        assert.deepEqual(json.options, []);
    });
});