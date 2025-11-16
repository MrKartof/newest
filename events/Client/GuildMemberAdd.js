import { Collection } from 'discord.js';
import Event from '../../structures/Event.js';

export default class GuildMemberAdd extends Event {
    constructor(...args) {
        super(...args, {
            name: 'guildMemberAdd',
        });
    }

    async run(member) {
        const guild = member.guild;

        const oldInvites = this.client.invites.get(guild.id) || new Collection();
        const newInvites = await guild.invites.fetch();
        const usedInvite = newInvites.find(invite => {
            const oldUses = oldInvites.get(invite.code) || 0;
            return invite.uses > oldUses;
        });

        let inviter = null;
        if (usedInvite) {
            inviter = usedInvite.inviter;
        }

        // Update invites
        this.client.invites.set(guild.id, new Collection(newInvites.map(invite => [invite.code, invite.uses])));

        const channel = guild.channels.cache.get('1424031933846913045');
        if (channel) {
            let inviteMessage = 'Unknown';
            if (inviter) {
                // Calculate total users invited by this inviter
                const inviterInvites = newInvites.filter(invite => invite.inviter && invite.inviter.id === inviter.id);
                const totalInvited = inviterInvites.reduce((sum, invite) => sum + invite.uses, 0);
                inviteMessage = `<@${inviter.id}> who has invited ${totalInvited} users`;
            }
            channel.send(`Welcome ${member}, you were invited by ${inviteMessage}`);
        }
    }
}
