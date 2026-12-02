const Discord = require('discord.js');
const client = new Discord.Client({intents : 3276799});
const commandHandler = require('./handlers/commandsHanlder');
const eventsHandler = require('./handlers/eventsHandler');

const private = require('./private.json');

client.commands = new Discord.Collection();

commandHandler(client);
eventsHandler(client);
client.login(private.token);