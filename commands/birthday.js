
const { statements } = require('../database');

function padTo2Digits(num) {
    return num.toString().padStart(2, '0');
}

function formatDate(date) {
    return [
        padTo2Digits(date.getDate()),
        padTo2Digits(date.getMonth() + 1),
        date.getFullYear(),
    ].join('/');
}

module.exports = {
    name: 'birthday',
    description: 'Permet à Alexandre de connaitre votre date d\'anniversaire',
    options: [
        {
            type: 'string',
            name: 'date',
            description: 'Votre date d\'anniversaire',
            required: true
        }
    ],

    async run(client, msg, args, author) {
        const birthday = args._hoistedOptions[0].value;
        const regex = /^([0-2][0-9]|(3)[0-1])(\/)(((0)[0-9])|((1)[0-2]))(\/)\d{4}$/;

        if (regex.test(birthday)) {
            statements.setBirthday.run(
                author.id,
                msg.member.displayName,
                formatDate(new Date()),
                birthday
            );

            msg.reply('Votre anniversaire a bien été mis à jour !');
        }
        else {
            msg.reply({
                content: 'Le format de la date est incorrecte, le format demandé est : **dd/mm/yyyy**',
                ephemeral: true
            });
        }
    }
};
