import Command from "../../structures/Command.js";

export default class Serverinfo extends Command {
    constructor(client) {
        super(client, {
            name: 'serverinfo',
            description: {
                content: 'Display information about the server.',
                usage: 'serverinfo',
                examples: ['serverinfo'],
            },
            aliases: ['sinfo', 'server'],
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
        const guild = ctx.guild;

        const createdAt = Math.floor(guild.createdTimestamp / 1000);
        const owner = await guild.fetchOwner();
        const memberCount = guild.memberCount;
        const channelCount = guild.channels.cache.size;
        const roleCount = guild.roles.cache.size;
        const emojiCount = guild.emojis.cache.size;
        const verificationLevel = guild.verificationLevel;

        const embed = this.client.embed()
            .setColor(this.client.color.default)
            .setAuthor({ name: `${guild.name}'s Information`, iconURL: guild.iconURL({ dynamic: true }) })
            .setThumbnail(guild.iconURL({ dynamic: true }))
            .addFields([
                { name: '`🏷️` Server Name', value: guild.name, inline: true },
                { name: '`🆔` Server ID', value: guild.id, inline: true },
                { name: '`👑` Owner', value: owner.user.username, inline: true },
                { name: '`📅` Created On', value: `<t:${createdAt}:F> (<t:${createdAt}:R>)`, inline: false },
                { name: '`👥` Members', value: memberCount.toString(), inline: true },
                { name: '`📺` Channels', value: channelCount.toString(), inline: true },
                { name: '`🎭` Roles', value: roleCount.toString(), inline: true },
                { name: '`😀` Emojis', value: emojiCount.toString(), inline: true },
                { name: '`🔒` Verification Level', value: verificationLevel.toString(), inline: true },
            ])
            .setFooter({ text: `Requested by ${ctx.author.tag}`, iconURL: ctx.author.displayAvatarURL({ dynamic: true }) })
            .setTimestamp();

        return ctx.sendMessage({ embeds: [embed] });
    }
}
