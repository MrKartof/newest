import Command from "../../structures/Command.js";
import InviteSystem from "../../database/inviteSystem.js";

export default class KeyClaim extends Command {
    constructor(client) {
        super(client, {
            name: "key-claim",
            description: {
                content: "Claim the bypass role using a generated key (role lasts 5 days).",
                usage: "key-claim <key>",
                examples: ["key-claim ABC123DEF456"],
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
            options: [
                {
                    name: "key",
                    description: "The claim key to use",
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
                content: "> `❌` - Please provide a claim key." 
            });
        }

        const keyData = InviteSystem.getKey(keyInput, ctx.guild.id);

        if (!keyData) {
            return ctx.sendMessage({ 
                content: "> `❌` - Invalid claim key. Please check the key and try again." 
            });
        }

        if (keyData.used) {
            return ctx.sendMessage({ 
                content: "> `❌` - This key has already been used." 
            });
        }

        if (keyData.guildId !== ctx.guild.id) {
            return ctx.sendMessage({ 
                content: "> `❌` - This key is not valid for this server." 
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

            InviteSystem.markKeyUsed(keyInput, ctx.guild.id, ctx.author.id);

            const duration = keyData.duration || 5;
            const expiresAt = Date.now() + (duration * 24 * 60 * 60 * 1000);
            InviteSystem.addRoleExpiration(ctx.author.id, ctx.guild.id, bypassRoleId, expiresAt);

            const expiryTimestamp = Math.floor(expiresAt / 1000);

            const embed = this.client.embed()
                .setTitle("`✅` Key Claimed!")
                .setColor(this.client.color.success)
                .setDescription(
                    `You successfully claimed your bypass role!\n\n` +
                    `**Bypass Role**: ${role}\n` +
                    `**Duration**: ${duration} day${duration === 1 ? '' : 's'}\n` +
                    `**Expires**: <t:${expiryTimestamp}:R> (<t:${expiryTimestamp}:F>)`
                )
                .setTimestamp();

            try {
                const logEmbed = this.client.embed()
                    .setTitle("`🔑` Key Claimed")
                    .setColor(this.client.color.info)
                    .setDescription(
                        `**User**: ${ctx.author.tag} (${ctx.author.id})\n` +
                        `**User Mention**: <@${ctx.author.id}>\n` +
                        `**Key**: \`${keyInput}\`\n` +
                        `**Role**: ${role}\n` +
                        `**Duration**: ${duration} day${duration === 1 ? '' : 's'}\n` +
                        `**Expires**: <t:${expiryTimestamp}:R> (<t:${expiryTimestamp}:F>)\n` +
                        `**Guild**: ${ctx.guild.name} (${ctx.guild.id})`
                    )
                    .setThumbnail(ctx.author.displayAvatarURL({ dynamic: true }))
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
                console.error('Error sending key claim log:', error);
            }

            return ctx.sendMessage({ embeds: [embed] });

        } catch (error) {
            console.error('Error adding bypass role:', error);
            return ctx.sendMessage({ 
                content: "> `❌` - Failed to add the bypass role. Please make sure I have the proper permissions and the role is below my highest role." 
            });
        }
    }
}
