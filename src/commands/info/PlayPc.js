import Command from "../../structures/Command.js";

export default class PlayPc extends Command {
    constructor(client) {
        super(client, {
            name: "play-pc",
            description: {
                content:
                    "Learn how to play on PC after using the bypasser.",
                usage: "play-pc",
                examples: ["play-pc"],
            },
            aliases: ["playpc", "pc"],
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
            .setTitle("`🖥️` How to Play on PC")
            .setColor(this.client.color.default)
            .setDescription(
                "Follow these steps to play Fortnite on PC after using our bypasser and gaining access to the Epic Dashboard!",
            )
            .addFields(
                {
                    name: "`📱` First Step - You need Telegram",
                    value: "Download and install Telegram on your device.",
                    inline: false,
                },
                {
                    name: "`🤖` Second Step - Go to the Raika Checker Bot",
                    value: "Open Telegram and search for the Raika Checker Bot.",
                    inline: false,
                },
                {
                    name: "`✅` Third Step - Check your accounts",
                    value: "Use the bot to check your account (cosmetics, skins, etc.).",
                    inline: false,
                },
                {
                    name: "`👤` Fourth Step - Find the account's display name",
                    value: "The display name will be shown by the Raika Checker.",
                    inline: false,
                },
                {
                    name: "`💾` Fifth Step - Go to Saved Accounts",
                    value: "Go back to Raika's menu and find the option called **Saved Accounts**.",
                    inline: false,
                },
                {
                    name: "`🔍` Sixth Step - Find your account",
                    value: "Click on Saved Accounts and it will show names of accounts you've checked before. Find yours and click it.",
                    inline: false,
                },
                {
                    name: "`🎮` Seventh Step - Click 'Play Fortnite'",
                    value: "When you click your account, buttons will appear. Click the **Play Fortnite** button.",
                    inline: false,
                },
                {
                    name: "`📥` Eighth Step - Download and run start.bat",
                    value: "After clicking the button, a file named **start.bat** will appear. Download it and open it to launch Fortnite!",
                    inline: false,
                },
            )
            .setFooter({
                text: "NetherVault 2FA Bypasser • Enjoy playing on PC!",
            })
            .setTimestamp();

        return ctx.sendMessage({ embeds: [embed] });
    }
}
