import InviteSystem from "../database/inviteSystem.js";

export async function checkExpiredRoles(client) {
    try {
        const expiredRoles = InviteSystem.getExpiredRoles(Date.now());

        for (const expiration of expiredRoles) {
            try {
                const guild = client.guilds.cache.get(expiration.guildId);
                
                if (!guild) {
                    InviteSystem.removeRoleExpiration(expiration.userId, expiration.guildId);
                    client.logger.info(`Cleaned up expiration for unavailable guild ${expiration.guildId}`);
                    continue;
                }

                try {
                    const member = await guild.members.fetch(expiration.userId).catch(() => null);
                    
                    if (member && member.roles.cache.has(expiration.roleId)) {
                        await member.roles.remove(expiration.roleId);
                        client.logger.info(`Removed expired bypass role from ${expiration.userId} in guild ${expiration.guildId}`);
                    }
                } catch (error) {
                    client.logger.error(`Error removing role from user ${expiration.userId} in guild ${expiration.guildId}:`, error);
                }

                InviteSystem.removeRoleExpiration(expiration.userId, expiration.guildId);
                client.logger.info(`Cleaned up expiration record for ${expiration.userId} in guild ${expiration.guildId}`);

            } catch (error) {
                client.logger.error(`Error processing expiration for ${expiration.userId}:`, error);
            }
        }
    } catch (error) {
        client.logger.error('Error in role expiration checker:', error);
    }
}

export function startRoleExpirationChecker(client) {
    checkExpiredRoles(client);
    
    setInterval(() => {
        checkExpiredRoles(client);
    }, 60 * 60 * 1000);
    
    client.logger.info('Role expiration checker started (runs every hour)');
}

export default { checkExpiredRoles, startRoleExpirationChecker };
