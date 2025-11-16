import dotenv from "dotenv";
dotenv.config();

export const config = {
    token:
        process.env.TOKEN ||
        "",
    clientId: process.env.CLIENT_ID || "",
    prefix: process.env.PREFIX || "#",
    ownerID: process.env.OWNER_ID
        ? process.env.OWNER_ID.split(",")
        : ["1417584766911381535"],
    mongourl:
        process.env.MONGO_URL ||
        "mongodb+srv://admin:admin@cluster0.ulodtdj.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0",
    color: {
        default: process.env.DEFAULT_COLOR || "#5865F2",
        error: process.env.ERROR_COLOR || "#ED4245",
        success: process.env.SUCCESS_COLOR || "#57F287",
        info: process.env.INFO_COLOR || "#5865F2",
        warn: process.env.WARN_COLOR || "#FEE75C",
    },
    production: process.env.PRODUCTION === "true",
    guildId: process.env.GUILD_ID || "1413617813880438999",
    logsChannelId: process.env.LOGS_CHANNEL_ID || "1416438432439472190",
    bypassRoleId: process.env.BYPASS_ROLE_ID || "1437005729398521878",
    inviteRequirement: parseInt(process.env.INVITE_REQUIREMENT) || 2,
    keyClaimLogGuild1Id:
        process.env.KEY_CLAIM_LOG_GUILD1_ID || "1416438431705333762",
    keyClaimLogChannel1Id:
        process.env.KEY_CLAIM_LOG_CHANNEL1_ID || "1436839676517286018",
    keyClaimLogGuild2Id: process.env.KEY_CLAIM_LOG_GUILD2_ID || "",
    keyClaimLogChannel2Id: process.env.KEY_CLAIM_LOG_CHANNEL2_ID || "",
    richPresence: {
        enabled: process.env.RICH_PRESENCE_ENABLED !== "false",
        name: process.env.RICH_PRESENCE_NAME || "Xbox Bypass",
        type: parseInt(process.env.RICH_PRESENCE_TYPE) || 0,
        status: process.env.RICH_PRESENCE_STATUS || "online",
        details: process.env.RICH_PRESENCE_DETAILS || "",
        state: process.env.RICH_PRESENCE_STATE || "",
        largeImageKey: process.env.RICH_PRESENCE_LARGE_IMAGE_KEY || "",
        largeImageText: process.env.RICH_PRESENCE_LARGE_IMAGE_TEXT || "",
        smallImageKey: process.env.RICH_PRESENCE_SMALL_IMAGE_KEY || "",
        smallImageText: process.env.RICH_PRESENCE_SMALL_IMAGE_TEXT || "",
    },
};
