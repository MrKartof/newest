import Command from "../../structures/Command.js";
import InviteRequirementData from "../../schemas/inviteRequirement.js";

export default class InviteRequirement extends Command {
    constructor(client) {
        super(client, {
            name: 'inviterequirement',
            description: {
                content: 'Change the number of invites required to claim the bypass role',
                usage: '<number>',
                examples: ['inviterequirement 5', 'inviterequirement 1'],
            },
            aliases: ['setinvites', 'setinviterequirement'],
            category: 'config',
            cooldown: 3,
            args: true,
            permissions: {
                dev: false,
                client: ['SendMessages', 'ViewChannel', 'EmbedLinks'],
                user: ['ManageGuild'],
            },
            slashCommand: true,
            options: [
                {
                    name: "amount",
                    description: "The number of invites required to claim",
                    type: 4,
                    required: true,
                    min_value: 1,
                },
            ]
        });
    }
    async run(ctx, args) {
        const embed = this.client.embed();
        const amount = ctx.isInteraction
            ? ctx.interaction.options.getInteger('amount')
            : parseInt(args[0]);

        if (!amount || amount < 1) {
            return ctx.sendMessage({ embeds: [embed.setColor(this.client.color.error).setDescription("❌ Please provide a valid number greater than 0!")] });
        }

        let data = await InviteRequirementData.findOne({ _id: ctx.guild.id });
        if (!data) {
            data = new InviteRequirementData({
                _id: ctx.guild.id,
                requirement: amount,
            });
            await data.save();
            return ctx.sendMessage({ embeds: [embed.setColor(this.client.color.success).setDescription(`✅ Set the invite requirement to \`${amount}\` invite${amount === 1 ? '' : 's'}!`)] });
        } else {
            data.requirement = amount;
            await data.save();
            return ctx.sendMessage({ embeds: [embed.setColor(this.client.color.success).setDescription(`✅ Updated the invite requirement to \`${amount}\` invite${amount === 1 ? '' : 's'}!`)] });
        }
    }
}
