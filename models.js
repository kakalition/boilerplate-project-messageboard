const mongoose = require('mongoose');
const { Schema } = mongoose;

// Define Reply Schema first as it's nested inside Thread
const ReplySchema = new Schema({
    text: { type: String, required: true },
    delete_password: { type: String, required: true },
    created_on: { type: Date, default: Date.now },
    reported: { type: Boolean, default: false }
});

// Define Thread Schema
const ThreadSchema = new Schema({
    board: { type: String, required: true },
    text: { type: String, required: true },
    delete_password: { type: String, required: true },
    created_on: { type: Date, default: Date.now },
    bumped_on: { type: Date, default: Date.now },
    reported: { type: Boolean, default: false },
    replies: [ReplySchema] // Array of nested reply objects
});

const Thread = mongoose.model('Thread', ThreadSchema);

module.exports = { Thread };