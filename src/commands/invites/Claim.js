import Command from "../../structures/Command.js";
import InviteSystem from "../../database/inviteSystem.js";

export default class Claim extends Command {
    constructor(client) {
        super(client, {
            name: "claim",
            description: {
                content: "Claim the bypass role using invites (role lasts 5 days).",
                usage: "claim",
                examples: ["claim"],
            },
            aliases: [],
            category: "invites",
            cooldown: 5,
            permissions: {
                dev: false,
                client: ["SendMessages", "ViewChannel", "EmbedLinks", "ManageRoles"],
                user: [],
            },
            slashCommand: true,
        });
    }

    async run(ctx, args) {
        const inviteCount = InviteSystem.getUserInvites(ctx.author.id, ctx.guild.id);
        const requiredInvites = await this.client.getInviteRequirement(ctx.guild.id);

        if (inviteCount < requiredInvites) {
            return ctx.sendMessage({ 
                content: `> \`❌\` - You don't have enough invites to claim. You need at least **${requiredInvites}** invite${requiredInvites === 1 ? '' : 's'}, but you only have **${inviteCount}**.` 
            });
        }

        const bypassRoleId = this.client.config.bypassRoleId;
        const role = ctx.guild.roles.cache.get(bypassRoleId);

        if (!role) {
            return ctx.sendMessage({ 
                content: "> `❌` - The bypass role is not configured properly. Please contact an administrator." 
            });
        }

        try {
            await ctx.member.roles.add(role);

            InviteSystem.removeInvites(ctx.author.id, ctx.guild.id, requiredInvites);

            const expiresAt = Date.now() + (5 * 24 * 60 * 60 * 1000);
            InviteSystem.addRoleExpiration(ctx.author.id, ctx.guild.id, bypassRoleId, expiresAt);

            const newCount = InviteSystem.getUserInvites(ctx.author.id, ctx.guild.id);

            const expiryDate = new Date(expiresAt);
            const expiryTimestamp = Math.floor(expiresAt / 1000);

            const embed = this.client.embed()
                .setTitle("`✅` Reward Claimed!")
                .setColor(this.client.color.success)
                .setDescription(
                    `You claimed your reward! You now have **${newCount}** invite${newCount === 1 ? '' : 's'} left.\n\n` +
                    `**Bypass Role**: ${role}\n` +
                    `**Expires**: <t:${expiryTimestamp}:R> (<t:${expiryTimestamp}:F>)`
                )
                .setTimestamp();

            return ctx.sendMessage({ embeds: [embed] });

        } catch (error) {
            console.error('Error adding bypass role:', error);
            return ctx.sendMessage({ 
                content: "> `❌` - Failed to add the bypass role. Please make sure I have the proper permissions and the role is below my highest role." 
            });
        }
    }
}
