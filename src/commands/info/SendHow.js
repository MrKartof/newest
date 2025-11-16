import Command from "../../structures/Command.js";

export default class SendHow extends Command {
    constructor(client) {
        super(client, {
            name: "send-how",
            description: {
                content:
                    "Send an explanation of how the bypasser works.",
                usage: "send-how",
                examples: ["send-how"],
            },
            aliases: ["sendhow", "how"],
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
            .setTitle("`❓` How Does It Work?")
            .setColor(this.client.color.default)
            .setDescription(
                "Learn about the Xbox Bypasser and how it helps you access your Epic Games account!",
            )
            .addFields(
                {
                    name: "`🔐` What is the Bypasser?",
                    value: "The Xbox Bypasser is a tool that helps you access Epic Games accounts linked to Xbox Live by bypassing Xbox's 2-factor authentication. It retrieves your Epic account details without needing to go through the normal Xbox login process.",
                    inline: false,
                },
                {
                    name: "`⚙️` How Does It Work?",
                    value: "`1️⃣` You provide an Xbox OAuth link from your Xbox account\n`2️⃣` The bot processes the link and authenticates with Epic Games\n`3️⃣` It retrieves your Epic account information (username, skins, etc.)\n`4️⃣` The account details are sent directly to your DMs\n`5️⃣` You can now access your Epic Games account data!",
                    inline: false,
                },
                {
                    name: "`✨` What Can You Get?",
                    value: "> Your Epic Games username\n> Total number of skins/cosmetics\n> Linked platforms (Xbox, PlayStation, etc.)\n> Account creation date\n> V-Bucks balance",
                    inline: false,
                },
                {
                    name: "`⚡` Quick & Safe",
                    value: "The entire process takes just a few seconds, and all your account information is sent privately to your DMs. Your data is never stored or shared with anyone else.",
                    inline: false,
                },
            )
            .setFooter({
                text: "NetherVault 2FA Bypasser • Fast, secure, and reliable",
            })
            .setTimestamp();

        return ctx.sendMessage({ embeds: [embed] });
    }
}
