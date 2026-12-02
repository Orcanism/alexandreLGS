const Discord = require('discord.js');
const client = new Discord.Client({intents : 3276799});
const commandHandler = require('./handlers/commandsHanlder');
const eventsHandler = require('./handlers/eventsHandler');
const processHandler = require('./handlers/processHandler');
const { db } = require('./database');

const private = require('./private.json');

client.commands = new Discord.Collection();

commandHandler(client);
eventsHandler(client);
processHandler(client, db);

client.login(private.token).catch(error => {
    console.error('[login] Unable to log in:', error);
    process.exit(1);
});