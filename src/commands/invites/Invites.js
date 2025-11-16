import Command from "../../structures/Command.js";
import InviteSystem from "../../database/inviteSystem.js";

export default class Invites extends Command {
    constructor(client) {
        super(client, {
            name: "invites",
            description: {
                content: "Check how many invites you or another user has.",
                usage: "invites [user]",
                examples: ["invites", "invites @User"],
            },
            aliases: [],
            category: "invites",
            cooldown: 3,
            permissions: {
                dev: false,
                client: ["SendMessages", "ViewChannel", "EmbedLinks"],
                user: [],
            },
            slashCommand: true,
            options: [
                {
                    name: "user",
                    description: "The user to check invites for (optional)",
                    type: 6,
                    required: false,
                },
            ]
        });
    }

    async run(ctx, args) {
        const targetUser = ctx.isInteraction 
            ? (ctx.interaction.options.getUser('user') || ctx.author)
            : (ctx.message.mentions.users.first() || ctx.author);

        const inviteCount = InviteSystem.getUserInvites(targetUser.id, ctx.guild.id);

        const embed = this.client.embed()
            .setTitle("`📨` Invite Count")
            .setColor(this.client.color.info)
            .setDescription(
                targetUser.id === ctx.author.id 
                    ? `You have **${inviteCount}** invite${inviteCount === 1 ? '' : 's'}.`
                    : `${targetUser.tag} has **${inviteCount}** invite${inviteCount === 1 ? '' : 's'}.`
            )
            .setTimestamp();

        return ctx.sendMessage({ embeds: [embed] });
    }
}
