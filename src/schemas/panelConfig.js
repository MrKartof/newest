import pkg from 'mongoose';
const { Schema, model } = pkg;

let PanelConfig = new Schema({
    _id: String,
    guildId: String,
    panelType: String,
    channelId: String,
    messageId: String,
})

export default model('panelConfig', PanelConfig);
