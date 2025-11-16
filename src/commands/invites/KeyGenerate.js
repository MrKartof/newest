import Command from "../../structures/Command.js";
import InviteSystem from "../../database/inviteSystem.js";
import { PermissionFlagsBits } from "discord.js";

function parseDuration(durationStr) {
    if (!durationStr) return null;
    
    const regex = /(\d+)(mo|y|d|h|m)/g;
    let totalDays = 0;
    let match;
    let hasMatch = false;
    
    while ((match = regex.exec(durationStr)) !== null) {
        hasMatch = true;
        const value = parseInt(match[1]);
        const unit = match[2];
        
        switch (unit) {
            case 'm':
                totalDays += value / (60 * 24);
                break;
            case 'h':
                totalDays += value / 24;
                break;
            case 'd':
                totalDays += value;
                break;
            case 'mo':
                totalDays += value * 30;
                break;
            case 'y':
                totalDays += value * 365;
                break;
        }
    }
    
    return hasMatch ? totalDays : null;
}

function formatDuration(durationStr) {
    const regex = /(\d+)(mo|y|d|h|m)/g;
    let parts = [];
    let match;
    
    while ((match = regex.exec(durationStr)) !== null) {
        const value = parseInt(match[1]);
        const unit = match[2];
        
        const unitNames = {
            'm': 'minute',
            'h': 'hour',
            'd': 'day',
            'mo': 'month',
            'y': 'year'
        };
        
        const unitName = unitNames[unit];
        parts.push(`${value} ${unitName}${value > 1 ? 's' : ''}`);
    }
    
    return parts.join(', ');
}

export default class KeyGenerate extends Command {
    constructor(client) {
        super(client, {
            name: "key-generate",
            description: {
                content: "Generate claim keys for the bypass role (Admin only).",
                usage: "key-generate <amount> <duration>",
                examples: ["key-generate 1 5d", "key-generate 3 1mo15d", "key-generate 1 1y"],
            },
            aliases: [],
            category: "invites",
            cooldown: 3,
            permissions: {
                dev: false,
                client: ["SendMessages", "ViewChannel", "EmbedLinks"],
                user: [PermissionFlagsBits.ManageGuild],
            },
            slashCommand: true,
            options: [
                {
                    name: "amount",
                    description: "Number of keys to generate",
                    type: 4,
                    required: true,
                    min_value: 1,
                    max_value: 10,
                },
                {
                    name: "duration",
                    description: "Duration (e.g., 5d, 1mo15d, 1y) - m=minutes, h=hours, d=days, mo=months, y=years",
                    type: 3,
                    required: true,
                },
            ]
        });
    }

    async run(ctx, args) {
        const amount = ctx.isInteraction 
            ? ctx.interaction.options.getInteger('amount')
            : parseInt(args[0]) || 1;

        const durationStr = ctx.isInteraction
            ? ctx.interaction.options.getString('duration')
            : args[1] || '5d';

        if (!amount || amount < 1 || amount > 10) {
            return ctx.sendMessage({ 
                content: "> `❌` - Please provide a valid amount between 1 and 10.",
                flags: ctx.isInteraction ? [64] : undefined
            });
        }

        const durationDays = parseDuration(durationStr);
        
        if (durationDays === null || durationDays <= 0) {
            return ctx.sendMessage({ 
                content: "> `❌` - Invalid duration format. Use formats like: `5d`, `1mo15d`, `1y`, `30m`, `12h`\n" +
                        "Valid units: `m` (minutes), `h` (hours), `d` (days), `mo` (months), `y` (years)",
                flags: ctx.isInteraction ? [64] : undefined
            });
        }
        
        if (durationDays > 3650) {
            return ctx.sendMessage({ 
                content: "> `❌` - Duration cannot exceed 10 years (3650 days).",
                flags: ctx.isInteraction ? [64] : undefined
            });
        }

        const keys = [];
        for (let i = 0; i < amount; i++) {
            const key = InviteSystem.generateKey(ctx.guild.id, ctx.author.id, durationDays);
            keys.push(key);
        }

        const keysFormatted = keys.map((key, index) => `**${index + 1}.** \`${key}\``).join('\n');
        const durationFormatted = formatDuration(durationStr);

        const embed = this.client.embed()
            .setTitle(`\`🔑\` Key${amount > 1 ? 's' : ''} Generated`)
            .setColor(this.client.color.success)
            .setDescription(
                `Successfully generated **${amount}** claim key${amount > 1 ? 's' : ''}!\n\n` +
                `${keysFormatted}\n\n` +
                `Users can claim ${amount > 1 ? 'these keys' : 'this key'} using \`/key-claim\` to get the bypass role for **${durationFormatted}**.`
            )
            .setFooter({ text: `Generated by ${ctx.author.tag}` })
            .setTimestamp();

        if (ctx.isInteraction) {
            await ctx.interaction.reply({ 
                embeds: [embed],
                ephemeral: true
            });
            
            return ctx.interaction.channel.send({ 
                content: "> `✅` - Key generated and sent to your DMs!" 
            });
        } else {
            await ctx.author.send({ embeds: [embed] }).catch(() => {});
            return ctx.sendMessage({ 
                content: "> `✅` - Key generated and sent to your DMs!" 
            });
        }
    }
}
