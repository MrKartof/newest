import Command from "../../structures/Command.js";
import { ActionRowBuilder, ButtonBuilder, ButtonStyle } from "discord.js";
import PanelConfig from "../../schemas/panelConfig.js";

export default class SendPanel extends Command {
    constructor(client) {
        super(client, {
            name: "send-panel",
            description: {
                content:
                    "Send an interactive bypass panel with helpful buttons.",
                usage: "send-panel",
                examples: ["send-panel"],
            },
            aliases: ["sendpanel", "panel"],
            category: "info",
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
        const embed = this.client
            .embed()
            .setTitle("`🔓` Xbox Bypass Panel")
            .setColor(this.client.color.default)
            .setDescription(
                "Welcome to the Xbox Bypass service! Follow the steps below to bypass Xbox 2FA authentication.",
            )
            .addFields(
                {
                    name: "`📋` How to Bypass",
                    value: "`1️⃣` Click **Xbox Tutorial** button to see step-by-step instructions\n`2️⃣` Follow the tutorial to get your Xbox OAuth link\n`3️⃣` Click **XBL Bypass** button and enter your link\n`4️⃣` Wait for the bot to process your request\n`5️⃣` Check your DMs for account details",
                    inline: false,
                },
                {
                    name: "`⚠️` What You Need",
                    value: "> A valid Xbox account linked to Epic Games\n> Your DMs must be enabled\n> The OAuth link (from tutorial)\n> Quick action (link expires fast)",
                    inline: false,
                },
                {
                    name: "`💡` Need Help?",
                    value: "Use the buttons below to get started!\n> **Xbox Tutorial** - Step-by-step guide\n> **XBL Bypass** - Start the bypass process\n> **Play PC** - Learn how to play on PC after bypass",
                    inline: false,
                },
            )
            .setFooter({
                text: "NetherVault 2FA Bypasser • Click buttons below to proceed",
            })
            .setTimestamp();

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId("xboxtut_button")
                .setLabel("Xbox Tutorial")
                .setStyle(ButtonStyle.Primary)
                .setEmoji("📕"),
            new ButtonBuilder()
                .setCustomId("xblbypass_button")
                .setLabel("XBL Bypass")
                .setStyle(ButtonStyle.Success)
                .setEmoji("🔓"),
            new ButtonBuilder()
                .setCustomId("playpc_button")
                .setLabel("Play PC")
                .setStyle(ButtonStyle.Primary)
                .setEmoji("🖥️"),
        );

        const message = await ctx.sendMessage({ embeds: [embed], components: [row] });

        const panelId = `${ctx.guild.id}:bypass`;
        await PanelConfig.findOneAndUpdate(
            { _id: panelId },
            {
                _id: panelId,
                guildId: ctx.guild.id,
                panelType: 'bypass',
                channelId: ctx.channel.id,
                messageId: message.id,
            },
            { upsert: true, new: true }
        );

        return message;
    }
}
