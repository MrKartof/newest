import Command from "../../structures/Command.js";

const SUGGESTION_CHANNEL_ID = "1424011297707659314";

export default class Suggest extends Command {
    constructor(client) {
        super(client, {
            name: 'suggest',
            description: {
                content: 'Submit a suggestion to the team.',
                usage: 'suggest <suggestion>',
                examples: ['suggest Add a new bypass method for another platform'],
            },
            aliases: ['suggestion'],
            category: 'info',
            cooldown: 30,
            permissions: {
                dev: false,
                client: ['SendMessages', 'ViewChannel', 'EmbedLinks'],
                user: [],
            },
            slashCommand: true,
            options: [
                {
                    name: "suggestion",
                    description: "Your suggestion",
                    type: 3,
                    required: true,
                },
            ]
        });
    }

    async run(ctx, args) {
        const suggestion = args.join(' ');

        // Check if suggestion is provided
        if (!suggestion || suggestion.trim() === '') {
            const embed = this.client.embed()
                .setColor(this.client.color.default)
                .setTitle("`❌` Error")
                .setDescription("Please provide a suggestion.")
                .setFooter({ text: `Requested by ${ctx.author.tag}`, iconURL: ctx.author.displayAvatarURL({ dynamic: true }) })
                .setTimestamp();

            return ctx.sendMessage({ embeds: [embed] });
        }

        try {
            // Get the suggestion channel
            const suggestionChannel = this.client.channels.cache.get(SUGGESTION_CHANNEL_ID);
            if (!suggestionChannel) {
                const embed = this.client.embed()
                    .setColor(this.client.color.default)
                    .setTitle("`❌` Error")
                    .setDescription("Suggestion channel not found. Please try again later.")
                    .setFooter({ text: `Requested by ${ctx.author.tag}`, iconURL: ctx.author.displayAvatarURL({ dynamic: true }) })
                    .setTimestamp();

                return ctx.sendMessage({ embeds: [embed] });
            }

            // Create suggestion embed
            const suggestionEmbed = this.client.embed()
                .setTitle("`💡` New Suggestion")
                .setColor(this.client.color.default)
                .addFields([
                    { name: "`👤` Suggested By", value: `${ctx.author.username} (\`${ctx.author.id}\`)`, inline: false },
                    { name: "`📝` Suggestion", value: suggestion, inline: false },
                ])
                .setFooter({ text: `Guild: ${ctx.guild.name}`, iconURL: ctx.guild.iconURL({ dynamic: true }) })
                .setTimestamp();

            // Send to suggestion channel
            await suggestionChannel.send({ embeds: [suggestionEmbed] });

            // Confirm to user
            const confirmEmbed = this.client.embed()
                .setColor(this.client.color.default)
                .setTitle("`✅` Suggestion Submitted")
                .setDescription("Your suggestion has been submitted successfully!")
                .addFields([
                    { name: "`📝` Your Suggestion", value: suggestion.length > 1024 ? suggestion.substring(0, 1021) + "..." : suggestion, inline: false },
                ])
                .setFooter({ text: `Requested by ${ctx.author.tag}`, iconURL: ctx.author.displayAvatarURL({ dynamic: true }) })
                .setTimestamp();

            await ctx.sendMessage({ embeds: [confirmEmbed] });

        } catch (error) {
            console.error('Suggestion error:', error);

            const errorEmbed = this.client.embed()
                .setColor(this.client.color.default)
                .setTitle("`❌` Error")
                .setDescription("An error occurred while submitting your suggestion. Please try again later.")
                .setFooter({ text: `Requested by ${ctx.author.tag}`, iconURL: ctx.author.displayAvatarURL({ dynamic: true }) })
                .setTimestamp();

            await ctx.sendMessage({ embeds: [errorEmbed] });
        }
    }
}
