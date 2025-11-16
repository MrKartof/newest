import Event from "../../structures/Event.js";
import Context from "../../structures/Context.js";
import { InteractionType, Collection, PermissionFlagsBits, CommandInteraction, ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder, MessageFlags } from "discord.js";

export default class InteractionCreate extends Event {
    constructor(...args) {
        super(...args, {
            name: 'interactionCreate'
        });
    }
    /**
     * 
     * @param {CommandInteraction} interaction
     */
    async run(interaction) {
        if (interaction.type === InteractionType.MessageComponent) {
            // Handle button interactions
            if (interaction.customId === 'xboxtut_button') {
                const cmd = this.client.commands.get('xboxtut');
                if (cmd) {
                    const ctx = new Context(interaction, []);
                    try {
                        await interaction.deferReply({ flags: MessageFlags.Ephemeral });
                        const newCtx = {
                            ...ctx,
                            sendMessage: async (options) => {
                                return await interaction.editReply(options);
                            }
                        };
                        return await cmd.run(newCtx, []);
                    } catch (error) {
                        console.error('Button interaction error:', error);
                        await interaction.reply({ content: 'An error occurred while processing your request.', flags: MessageFlags.Ephemeral }).catch(() => {});
                    }
                }
            } else if (interaction.customId === 'xblbypass_button') {
                // Show modal to get the link
                const modal = new ModalBuilder()
                    .setCustomId('xblbypass_modal')
                    .setTitle('XBL Bypass - Enter OAuth Link');

                const linkInput = new TextInputBuilder()
                    .setCustomId('oauth_link')
                    .setLabel('Xbox OAuth Link')
                    .setStyle(TextInputStyle.Paragraph)
                    .setPlaceholder('Paste your Xbox OAuth link here...')
                    .setRequired(true);

                const actionRow = new ActionRowBuilder().addComponents(linkInput);
                modal.addComponents(actionRow);

                await interaction.showModal(modal);
            } else if (interaction.customId === 'playpc_button') {
                const cmd = this.client.commands.get('play-pc');
                if (cmd) {
                    const ctx = new Context(interaction, []);
                    try {
                        await interaction.deferReply({ flags: MessageFlags.Ephemeral });
                        const newCtx = {
                            ...ctx,
                            sendMessage: async (options) => {
                                return await interaction.editReply(options);
                            }
                        };
                        return await cmd.run(newCtx, []);
                    } catch (error) {
                        console.error('Button interaction error:', error);
                        await interaction.reply({ content: 'An error occurred while processing your request.', flags: MessageFlags.Ephemeral }).catch(() => {});
                    }
                }
            }
        } else if (interaction.type === InteractionType.ModalSubmit) {
            // Handle modal submission for xblbypass
            if (interaction.customId === 'xblbypass_modal') {
                const link = interaction.fields.getTextInputValue('oauth_link');
                const cmd = this.client.commands.get('xblbypass');
                if (cmd) {
                    try {
                        await interaction.deferReply({ flags: MessageFlags.Ephemeral });
                    } catch (deferError) {
                        console.error('Failed to defer modal submission:', deferError);
                        try {
                            await interaction.reply({ content: 'An error occurred while processing your request.', flags: MessageFlags.Ephemeral });
                        } catch (replyError) {
                            console.error('Failed to reply to modal:', replyError);
                        }
                        return;
                    }

                    try {
                        const ctx = new Context(interaction, [link]);
                        const newCtx = {
                            ...ctx,
                            sendDeferMessage: async () => {
                                // Already deferred, this is a no-op
                                return;
                            },
                            editMessage: async (options) => {
                                return await interaction.editReply(options);
                            }
                        };
                        return await cmd.run(newCtx, [link]);
                    } catch (error) {
                        console.error('Modal submission error:', error);
                        try {
                            await interaction.editReply({ content: 'An error occurred while processing your request.' });
                        } catch (editError) {
                            console.error('Failed to edit reply after error:', editError);
                        }
                    }
                }
            }
        } else if (interaction.type === InteractionType.ApplicationCommand) {
            const { commandName } = interaction;
            if (!commandName) return await interaction.reply({ content: 'Unknown interaction!' }).catch(() => { });
            
            const cmd = this.client.commands.get(interaction.commandName);
            if (!cmd || !cmd.slashCommand) return;
            
            const command = cmd.name.toLowerCase();
            const ctx = new Context(interaction, interaction.options.data);
            
            this.client.logger.cmd('%s used by %s from %s', command, ctx.author.id, ctx.guild?.id || 'DM');
            
            if (!interaction.inGuild() || !interaction.channel.permissionsFor(interaction.guild.members.me).has(PermissionFlagsBits.ViewChannel)) {
                return await interaction.reply({ content: 'I cannot see this channel!', flags: MessageFlags.Ephemeral }).catch(() => { });
            }

            if (!interaction.guild.members.me.permissions.has(PermissionFlagsBits.SendMessages)) {
                return await interaction.author.send({ content: `I don't have **\`SEND_MESSAGES\`** permission in \`${interaction.guild.name}\`\nchannel: <#${interaction.channelId}>` }).catch(() => { });
            }

            if (!interaction.guild.members.me.permissions.has(PermissionFlagsBits.EmbedLinks)) {
                return await interaction.reply({ content: 'I don\'t have **`EMBED_LINKS`** permission.', flags: MessageFlags.Ephemeral }).catch(() => { });
            }

            // Check permissions
            if (cmd.permissions) {
                if (cmd.permissions.client) {
                    if (!interaction.guild.members.me.permissions.has(cmd.permissions.client)) {
                        return await interaction.reply({ content: 'I don\'t have enough permissions to execute this command.', flags: MessageFlags.Ephemeral }).catch(() => { });
                    }
                }

                if (cmd.permissions.user) {
                    if (!interaction.member.permissions.has(cmd.permissions.user)) {
                        return await interaction.reply({ content: 'You don\'t have enough permissions to execute this command.', flags: MessageFlags.Ephemeral }).catch(() => { });
                    }
                }
                
                if (cmd.permissions.dev) {
                    if (this.client.config.ownerID) {
                        const findDev = this.client.config.ownerID.find((x) => x === interaction.user.id);
                        if (!findDev) {
                            return await interaction.reply({ content: 'This command is only for developers.', flags: MessageFlags.Ephemeral }).catch(() => { });
                        }
                    }
                }
            }

            // Cooldown handling
            if (!this.client.cooldowns.has(commandName)) {
                this.client.cooldowns.set(commandName, new Collection());
            }
            
            const now = Date.now();
            const timestamps = this.client.cooldowns.get(commandName);
            const cooldownAmount = Math.floor(cmd.cooldown || 5) * 1000;
            
            if (!timestamps.has(interaction.user.id)) {
                timestamps.set(interaction.user.id, now);
                setTimeout(() => timestamps.delete(interaction.user.id), cooldownAmount);
            } else {
                const expirationTime = timestamps.get(interaction.user.id) + cooldownAmount;
                const timeLeft = (expirationTime - now) / 1000;
                if (now < expirationTime && timeLeft > 0.9) {
                    return interaction.reply({ 
                        content: `Please wait ${timeLeft.toFixed(1)} more second(s) before reusing the \`${commandName}\` command.`,
                        flags: MessageFlags.Ephemeral
                    });
                }
                timestamps.set(interaction.user.id, now);
                setTimeout(() => timestamps.delete(interaction.user.id), cooldownAmount);
            }
            
            try {
                return await cmd.run(ctx, ctx.args);
            } catch (error) {
                console.error(error);
                await interaction.reply({
                    flags: MessageFlags.Ephemeral,
                    content: 'An unexpected error occurred, the developers have been notified.',
                }).catch(() => { });
            }
        }
    }
}