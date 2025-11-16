import Command from "../../structures/Command.js";

export default class Userinfo extends Command {
    constructor(client) {
        super(client, {
            name: 'userinfo',
            description: {
                content: 'Display information about a user.',
                usage: 'userinfo [user]',
                examples: ['userinfo', 'userinfo @user'],
            },
            aliases: ['uinfo', 'user'],
            category: 'info',
            cooldown: 3,
            permissions: {
                dev: false,
                client: ['SendMessages', 'ViewChannel', 'EmbedLinks'],
                user: [],
            },
            slashCommand: true,
            options: [
                {
                    name: "user",
                    description: "The user to get info about (optional)",
                    type: 6, // USER type
                    required: false,
                },
            ],
        });
    }

    async run(ctx, args) {
        let user = ctx.author;
        let member = ctx.member;

        if (ctx.isInteraction) {
            const mentionedUser = ctx.interaction.options.getUser('user');
            if (mentionedUser) {
                user = mentionedUser;
                member = ctx.guild.members.cache.get(user.id);
            }
        } else {
            if (args[0]) {
                const mentioned = ctx.mentions.users.first() || this.client.users.cache.get(args[0]);
                if (mentioned) {
                    user = mentioned;
                    member = ctx.guild.members.cache.get(user.id);
                }
            }
        }

        if (!member) {
            member = ctx.guild.members.cache.get(user.id);
        }

        const createdAt = Math.floor(user.createdTimestamp / 1000);
        const joinedAt = member ? Math.floor(member.joinedTimestamp / 1000) : null;
        const roles = member ? member.roles.cache.filter(r => r.id !== ctx.guild.id).map(r => r.toString()).join(', ') : 'None';

        const fields = [
            { name: '`👤` Username', value: user.username, inline: true },
            { name: '`🆔` User ID', value: user.id, inline: true },
            { name: '`📅` Account Created', value: `<t:${createdAt}:F> (<t:${createdAt}:R>)`, inline: false },
            member ? { name: '`📆` Joined Server', value: `<t:${joinedAt}:F> (<t:${joinedAt}:R>)`, inline: false } : null,
            member && member.roles.cache.size > 1 ? { name: '`🎭` Roles', value: roles || 'None', inline: false } : null,
        ].filter(Boolean);

        const embed = this.client.embed()
            .setColor(this.client.color.default)
            .setAuthor({ name: `${user.username}'s Information`, iconURL: user.displayAvatarURL({ dynamic: true }) })
            .setThumbnail(user.displayAvatarURL({ dynamic: true }))
            .addFields(fields)
            .setFooter({ text: `Requested by ${ctx.author.tag}`, iconURL: ctx.author.displayAvatarURL({ dynamic: true }) })
            .setTimestamp();

        return ctx.sendMessage({ embeds: [embed] });
    }
}
