import { Collection } from "discord.js";
import Event from "../../structures/Event.js";
import { startRoleExpirationChecker } from "../../utils/roleExpirationChecker.js";

export default class ClientReady extends Event {
    constructor(...args) {
        super(...args, {
            name: "clientReady",
            once: true,
        });
    }
    async run() {
        this.client.logger.ready(`Logged in as ${this.client.user.tag}`);

        // Calculate total unique users across all guilds
        const uniqueUsers = new Set();
        for (const guild of this.client.guilds.cache.values()) {
            const members = await guild.members.fetch();
            members.forEach((member) => uniqueUsers.add(member.user.id));
        }
        const totalUsers = uniqueUsers.size;

        this.client.logger.ready(
            `Serving ${this.client.guilds.cache.size} guilds with ${totalUsers} users`,
        );

        this.client.user.setPresence({
            activities: [
                {
                    name: `#help | ${totalUsers} users`,
                    type: 3, // Watching
                },
            ],
            status: "idle",
        });

        // Fetch invites for all guilds
        for (const guild of this.client.guilds.cache.values()) {
            try {
                const invites = await guild.invites.fetch();
                this.client.invites.set(
                    guild.id,
                    new Collection(
                        invites.map((invite) => [invite.code, invite.uses]),
                    ),
                );
            } catch (error) {
                this.client.logger.error(
                    `Failed to fetch invites for guild ${guild.id}: ${error}`,
                );
            }
        }

        // Start role expiration checker
        startRoleExpirationChecker(this.client);
    }
}
