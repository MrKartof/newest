import Command from "../../structures/Command.js";
import InviteSystem from "../../database/inviteSystem.js";
import { PermissionFlagsBits } from "discord.js";

export default class AddInvite extends Command {
    constructor(client) {
        super(client, {
            name: "add-invite",
            description: {
                content: "Add invites to a user (Admin only).",
                usage: "add-invite <user> <amount>",
                examples: ["add-invite @User 5"],
            },
            aliases: [],
            category: "invites",
            cooldown: 3,
            permissions: {
                dev: false,
                client: ["SendMessages", "ViewChannel", "EmbedLinks"],
                user: [PermissionFlagsBits.ManageGuild],
            },
            slashCommand: true,
            options: [
                {
                    name: "user",
                    description: "The user to add invites to",
                    type: 6,
                    required: true,
                },
                {
                    name: "amount",
                    description: "The number of invites to add",
                    type: 4,
                    required: true,
                },
            ]
        });
    }

    async run(ctx, args) {
        const targetUser = ctx.isInteraction 
            ? ctx.interaction.options.getUser('user')
            : ctx.message.mentions.users.first();

        const amount = ctx.isInteraction
            ? ctx.interaction.options.getInteger('amount')
            : parseInt(args[1]);

        if (!targetUser) {
            return ctx.sendMessage({ content: "> `❌` - Please mention a user to add invites to." });
        }

        if (!amount || amount <= 0) {
            return ctx.sendMessage({ content: "> `❌` - Please provide a valid amount greater than 0." });
        }

        InviteSystem.addInvites(targetUser.id, ctx.guild.id, amount);
        const newCount = InviteSystem.getUserInvites(targetUser.id, ctx.guild.id);

        const embed = this.client.embed()
            .setTitle("`✅` Invites Added")
            .setColor(this.client.color.success)
            .setDescription(`Added **${amount}** invite${amount === 1 ? '' : 's'} to ${targetUser.tag}.\n\nThey now have **${newCount}** invite${newCount === 1 ? '' : 's'}.`)
            .setTimestamp();

        return ctx.sendMessage({ embeds: [embed] });
    }
}
