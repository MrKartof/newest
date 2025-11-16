import Command from "../../structures/Command.js";
import InviteSystem from "../../database/inviteSystem.js";

export default class Bstatus extends Command {
    constructor(client) {
        super(client, {
            name: "bstatus",
            description: {
                content: "Check your bypass role status and see how much time you have left.",
                usage: "bstatus",
                examples: ["bstatus"],
            },
            aliases: ["bypassstatus", "status"],
            category: "invites",
            cooldown: 3,
            permissions: {
                dev: false,
                client: ["SendMessages", "ViewChannel", "EmbedLinks"],
                user: [],
            },
            slashCommand: true,
        });
    }

    async run(ctx, args) {
        const embed = this.client.embed();
        const inviteCount = InviteSystem.getUserInvites(ctx.author.id, ctx.guild.id);
        const bypassRoleId = this.client.config.bypassRoleId;
        const role = ctx.guild.roles.cache.get(bypassRoleId);

        if (!role) {
            return ctx.sendMessage({ 
                content: "> `❌` - The bypass role is not configured properly. Please contact an administrator." 
            });
        }

        const roleExpiration = InviteSystem.getRoleExpiration(ctx.author.id, ctx.guild.id);

        if (!roleExpiration || !roleExpiration.expiresAt || roleExpiration.roleId !== bypassRoleId) {
            if (roleExpiration && roleExpiration.roleId !== bypassRoleId) {
                InviteSystem.removeRoleExpiration(ctx.author.id, ctx.guild.id);
            }

            embed
                .setTitle("`❌` No Active Bypass")
                .setColor(this.client.color.error)
                .setDescription(
                    "You don't have an active bypass role.\n\n" +
                    `**Current Invites**: ${inviteCount}\n\n` +
                    "Use `/claim` to claim the bypass role with invites or `/key-claim` to use a claim key!"
                )
                .setTimestamp();

            return ctx.sendMessage({ embeds: [embed] });
        }

        const now = Date.now();
        const expiresAt = roleExpiration.expiresAt;
        const timeLeft = expiresAt - now;
        const expiryTimestamp = Math.floor(expiresAt / 1000);
        const hasRole = ctx.member.roles.cache.has(bypassRoleId);

        if (timeLeft <= 0) {
            embed
                .setTitle("`⚠️` Bypass Role Expired")
                .setColor(this.client.color.error)
                .setDescription(
                    "Your bypass role has expired!\n\n" +
                    `**Current Invites**: ${inviteCount}\n` +
                    `**Expired**: <t:${expiryTimestamp}:R>\n\n` +
                    "Use `/claim` to get the bypass role again with invites or `/key-claim` to use a claim key!"
                )
                .setTimestamp();

            return ctx.sendMessage({ embeds: [embed] });
        }

        if (!hasRole) {
            embed
                .setTitle("`⚠️` Role Removed Early")
                .setColor(this.client.color.error)
                .setDescription(
                    "Your bypass role was removed before it expired.\n\n" +
                    `**Time was remaining**: ${formatTimeRemaining(timeLeft)}\n` +
                    `**Was set to expire**: <t:${expiryTimestamp}:R>\n` +
                    `**Current Invites**: ${inviteCount}\n\n` +
                    "The role may have been manually removed by an admin. Use `/claim` or `/key-claim` to get it again!"
                )
                .setTimestamp();

            return ctx.sendMessage({ embeds: [embed] });
        }

        embed
            .setTitle("`✅` Active Bypass Status")
            .setColor(this.client.color.success)
            .setDescription(
                `✅ You have an active bypass role!\n\n` +
                `**Bypass Role**: ${role}\n` +
                `**Time Remaining**: ${formatTimeRemaining(timeLeft)}\n` +
                `**Expires**: <t:${expiryTimestamp}:R> (<t:${expiryTimestamp}:F>)\n` +
                `**Current Invites**: ${inviteCount}`
            )
            .setFooter({
                text: "Your bypass role will be automatically removed when it expires",
            })
            .setTimestamp();

        return ctx.sendMessage({ embeds: [embed] });
    }
}

function formatTimeRemaining(timeLeft) {
    const days = Math.floor(timeLeft / (24 * 60 * 60 * 1000));
    const hours = Math.floor((timeLeft % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));
    const minutes = Math.floor((timeLeft % (60 * 60 * 1000)) / (60 * 1000));

    let timeRemainingText = "";
    if (days > 0) {
        timeRemainingText += `${days} day${days !== 1 ? 's' : ''} `;
    }
    if (hours > 0 || days > 0) {
        timeRemainingText += `${hours} hour${hours !== 1 ? 's' : ''} `;
    }
    timeRemainingText += `${minutes} minute${minutes !== 1 ? 's' : ''}`;

    return timeRemainingText.trim();
}
