import Command from "../../structures/Command.js";
import PanelConfig from "../../schemas/panelConfig.js";

export default class BsendPrices extends Command {
    constructor(client) {
        super(client, {
            name: "bsend-prices",
            description: {
                content:
                    "Send bypasser pricing and access information panel.",
                usage: "bsend-prices",
                examples: ["bsend-prices"],
            },
            aliases: ["bsendprices", "prices-panel"],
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
            .setTitle("`💎` Bypasser Access & Pricing")
            .setColor(this.client.color.default)
            .setDescription(
                "Get access to the Bypasser role and enjoy premium features!",
            )
            .addFields(
                {
                    name: "`🎁` Free Access - Invite Reward",
                    value: "**2 invites** = Bypasser role for **5 days** access\n> Invite friends to get temporary access!",
                    inline: false,
                },
                {
                    name: "`💰` Premium Pricing",
                    value: "> **$5** - 15 days access\n> **$8** - 30 days access\n> **$30** - Lifetime access",
                    inline: false,
                },
                {
                    name: "`📝` How to Claim Your Role",
                    value: "**For Free Access:**\n`1️⃣` Invite 2 members using your invite link\n`2️⃣` Use `/claim` command to get your role\n\n**For Premium Access:**\n`1️⃣` Contact server admins or use the payment method\n`2️⃣` Receive your access key after payment\n`3️⃣` Use `/key-claim <key>` to activate your role",
                    inline: false,
                },
            )
            .setFooter({
                text: "NetherVault 2FA Bypasser • Choose your access method",
            })
            .setTimestamp();

        const message = await ctx.sendMessage({ embeds: [embed] });

        const panelId = `${ctx.guild.id}:prices`;
        await PanelConfig.findOneAndUpdate(
            { _id: panelId },
            {
                _id: panelId,
                guildId: ctx.guild.id,
                panelType: 'prices',
                channelId: ctx.channel.id,
                messageId: message.id,
            },
            { upsert: true, new: true }
        );

        return message;
    }
}
