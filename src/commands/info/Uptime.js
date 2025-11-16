import Command from "../../structures/Command.js";

export default class Uptime extends Command {
    constructor(client) {
        super(client, {
            name: 'uptime',
            description: {
                content: 'Display the bot\'s uptime.',
                usage: 'uptime',
                examples: ['uptime'],
            },
            aliases: [],
            category: 'info',
            cooldown: 3,
            permissions: {
                dev: false,
                client: ['SendMessages', 'ViewChannel', 'EmbedLinks'],
                user: [],
            },
            slashCommand: true,
        });
    }

    async run(ctx, args) {
        const totalSeconds = Math.floor(this.client.uptime / 1000);
        const days = Math.floor(totalSeconds / 86400);
        const hours = Math.floor(totalSeconds / 3600) % 24;
        const minutes = Math.floor(totalSeconds / 60) % 60;
        const seconds = totalSeconds % 60;

        const uptime = `${days}d ${hours}h ${minutes}m ${seconds}s`;

        const embed = this.client.embed()
            .setColor(this.client.color.default)
            .setAuthor({ name: '⏰ Bot Uptime', iconURL: this.client.user.displayAvatarURL() })
            .setThumbnail(this.client.user.displayAvatarURL())
            .addFields([
                { name: 'Uptime', value: `\`\`\`yml\n${uptime}\`\`\``, inline: false },
            ])
            .setFooter({ text: `Requested by ${ctx.author.tag}`, iconURL: ctx.author.displayAvatarURL({ dynamic: true }) })
            .setTimestamp();

        return ctx.sendMessage({ embeds: [embed] });
    }
}
