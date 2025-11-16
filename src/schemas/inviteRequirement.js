import pkg from 'mongoose';
const { Schema, model } = pkg;

let InviteRequirement = new Schema({
    _id : String,
    requirement : Number, 
})

export default model('inviteRequirement', InviteRequirement);
