import Command from "../../structures/Command.js";

export default class Xboxtut extends Command {
    constructor(client) {
        super(client, {
            name: "xboxtut",
            description: {
                content: "Step-by-step guide to bypass Xbox login.",
                usage: "xboxtut",
                examples: ["xboxtut"],
            },
            aliases: [],
            category: "bypass",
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
        // Check if user has bypass role
        if (!ctx.member.roles.cache.has(this.client.config.bypassRoleId)) {
            return ctx.sendMessage({ content: "> `❌` - You don't have permission to use this command. You need the bypass role." });
        }

        const embed = this.client
            .embed()
            .setTitle("Bypass Tutorial for Xbox Login")
            .setColor(this.client.color.default)
            .addFields(
                {
                    name: "`🔗` Step 1 — Get Xbox Login Link",
                    value: "Click here: [Xbox OAuth Login](https://login.live.com/oauth20_authorize.srf?client_id=82023151-c27d-4fb5-8551-10c10724a55e&redirect_uri=https%3A%2F%2Faccounts.epicgames.com%2FOAuthAuthorized&state=&scope=xboxlive.signin&service_entity=undefined&force_verify=true&response_type=code&display=popup)\n\nLogin with your **Xbox account**, then copy the **URL** from your browser after login.",
                },
                {
                    name: "`📥` Step 2 — Run the Bot Command",
                    value: "Use the command:\n```/xblbypass link: <your OAuth link>```",
                },
                {
                    name: "`🔑` Step 3 — Get Access",
                    value: "The bot will DM you with:\n> `👤` Epic username\n> `🎨` Skin count\n> `📊` Account level\n> `🔗` Linked platforms\n> `📁` Secure access link",
                },
                {
                    name: "`⚠️` Important Notes",
                    value: "> Make sure your **DMs are enabled**.\n> The access link **expires quickly** — redeem it fast.\n> **Never share your OAuth link** with anyone.",
                },
                {
                    name: "`❓` Need Help?",
                    value: "> Dm <@1117129475684048936> or <@935423598812885083>",
                },
            )
            .setFooter({ text: "NetherVault 2FA Bypasser" })
            .setTimestamp();

        return ctx.sendMessage({ embeds: [embed] });
    }
}
