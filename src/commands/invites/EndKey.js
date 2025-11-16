import Command from "../../structures/Command.js";
import InviteSystem from "../../database/inviteSystem.js";
import { PermissionFlagsBits } from "discord.js";

export default class EndKey extends Command {
    constructor(client) {
        super(client, {
            name: "end-key",
            description: {
                content: "Revoke a user's claimed bypass role and subscription by key (Admin only).",
                usage: "end-key <key>",
                examples: ["end-key abc12def-gh34-ij56-kl78-mn90opqrstuv"],
            },
            aliases: [],
            category: "invites",
            cooldown: 3,
            permissions: {
                dev: false,
                client: ["SendMessages", "ViewChannel", "EmbedLinks", "ManageRoles"],
                user: [PermissionFlagsBits.ManageGuild],
            },
            slashCommand: true,
            options: [
                {
                    name: "key",
                    description: "The claim key to revoke",
                    type: 3,
                    required: true,
                },
            ]
        });
    }

    async run(ctx, args) {
        const keyInput = ctx.isInteraction 
            ? ctx.interaction.options.getString('key')
            : args[0];

        if (!keyInput) {
            return ctx.sendMessage({ 
                content: "> `❌` - Please provide a claim key to revoke." 
            });
        }

        const keyData = InviteSystem.getKey(keyInput, ctx.guild.id);

        if (!keyData) {
            return ctx.sendMessage({ 
                content: "> `❌` - Invalid claim key. Please check the key and try again." 
            });
        }

        if (!keyData.used) {
            return ctx.sendMessage({ 
                content: "> `❌` - This key has not been claimed yet. Only claimed keys can be revoked." 
            });
        }

        if (!keyData.usedBy) {
            return ctx.sendMessage({ 
                content: "> `❌` - No user data found for this key." 
            });
        }

        const userId = keyData.usedBy;

        const bypassRoleId = this.client.config.bypassRoleId;
        const role = ctx.guild.roles.cache.get(bypassRoleId);

        if (!role) {
            return ctx.sendMessage({ 
                content: "> `❌` - The bypass role is not configured properly. Please contact an administrator." 
            });
        }

        const roleExpiration = InviteSystem.getRoleExpiration(userId, ctx.guild.id);

        if (!roleExpiration) {
            return ctx.sendMessage({ 
                content: "> `❌` - This user does not have an active bypass role subscription." 
            });
        }

        try {
            const member = await ctx.guild.members.fetch(userId);
            const targetUser = member.user;
            
            if (member.roles.cache.has(bypassRoleId)) {
                await member.roles.remove(role);
            }

            InviteSystem.removeRoleExpiration(userId, ctx.guild.id);

            const embed = this.client.embed()
                .setTitle("`✅` Subscription Ended")
                .setColor(this.client.color.success)
                .setDescription(
                    `Successfully revoked bypass role subscription!\n\n` +
                    `**User**: ${targetUser.tag}\n` +
                    `**Key**: \`${keyInput}\`\n` +
                    `**Role**: ${role}\n` +
                    `**Revoked by**: ${ctx.author.tag}`
                )
                .setTimestamp();

            try {
                const logEmbed = this.client.embed()
                    .setTitle("`🔴` Subscription Ended")
                    .setColor(this.client.color.error)
                    .setDescription(
                        `**User**: ${targetUser.tag} (${targetUser.id})\n` +
                        `**User Mention**: <@${targetUser.id}>\n` +
                        `**Key**: \`${keyInput}\`\n` +
                        `**Role**: ${role}\n` +
                        `**Revoked by**: ${ctx.author.tag} (${ctx.author.id})\n` +
                        `**Guild**: ${ctx.guild.name} (${ctx.guild.id})`
                    )
                    .setThumbnail(targetUser.displayAvatarURL({ dynamic: true }))
                    .setTimestamp();

                const logGuild1 = this.client.guilds.cache.get(this.client.config.keyClaimLogGuild1Id);
                if (logGuild1) {
                    const logChannel1 = logGuild1.channels.cache.get(this.client.config.keyClaimLogChannel1Id);
                    if (logChannel1) {
                        await logChannel1.send({ embeds: [logEmbed] });
                    }
                }

                const logGuild2 = this.client.guilds.cache.get(this.client.config.keyClaimLogGuild2Id);
                if (logGuild2) {
                    const logChannel2 = logGuild2.channels.cache.get(this.client.config.keyClaimLogChannel2Id);
                    if (logChannel2) {
                        await logChannel2.send({ embeds: [logEmbed] });
                    }
                }
            } catch (error) {
                console.error('Error sending subscription end log:', error);
            }

            return ctx.sendMessage({ embeds: [embed] });

        } catch (error) {
            console.error('Error revoking bypass role:', error);
            return ctx.sendMessage({ 
                content: "> `❌` - Failed to revoke the bypass role. Please make sure I have the proper permissions and the role is below my highest role." 
            });
        }
    }
}
