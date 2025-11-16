import { CommandInteraction, Message, MessageFlags } from "discord.js";

export default class Context {
    constructor(ctx, args) {
        this.ctx = ctx;
        this.isInteraction = ctx instanceof CommandInteraction;
        this.interaction = this.isInteraction ? ctx : null;
        this.message = this.isInteraction ? null : ctx;
        this.id = ctx.id;
        this.channelId = ctx.channelId;
        this.client = ctx.client;
        this.author = ctx instanceof Message ? ctx.author : ctx.user;
        this.channel = ctx.channel;
        this.guild = ctx.guild;
        this.createdAt = ctx.createdAt;
        this.createdTimestamp = ctx.createdTimestamp;
        this.member = ctx.member;
        this.setArgs(args);
    }
    setArgs(args) {
        if (this.isInteraction) {
            this.args = args.map(arg => arg.value);
        }
        else {
            this.args = args;
        }
    }
    sendMessage(content) {
        if(this.isInteraction) {
            const options = typeof content === 'object' ? { ...content } : { content };
            if (options.ephemeral) {
                options.flags = MessageFlags.Ephemeral;
                delete options.ephemeral;
            }
            this.msg = this.interaction.reply(options);
            return this.msg;
        } else {
            this.msg = this.message.channel.send(content);
            return this.msg;
        }
    }
    async editMessage(content) {
        if(this.isInteraction) {
            const options = typeof content === 'object' ? { ...content } : { content };
            if (options.ephemeral) {
                delete options.ephemeral;
            }
            this.msg = await this.interaction.editReply(options);
            return this.msg;
        } else {
            this.msg = await this.msg.edit(content);
            return this.msg;
        }
    }
    async sendDeferMessage(content) {
        if (this.isInteraction) {
            const options = { fetchReply: true };
            if (content && content.ephemeral) {
                options.flags = MessageFlags.Ephemeral;
            }
            this.msg = await this.interaction.deferReply(options);
            return this.msg;
        } else {
            if (content && typeof content === 'object') {
                this.msg = await this.message.channel.send(content);
            } else {
                this.msg = await this.message.channel.send(content || '');
            }
            return this.msg;
        }
    }
    async sendFollowUp(content) {
        if (this.isInteraction) {
            await this.followUp(content);
        } else {
            this.channel.send(content);
        }
    }
}