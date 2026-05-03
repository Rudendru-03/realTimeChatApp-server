const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
    conversationId: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'Conversation',
        required: true 
    },
    sender: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User',
        required: true 
    },
    text: { 
        type: String, 
        default: "" 
    },
    messageType: { 
        type: String, 
        enum: ['text', 'image', 'audio', 'file'], 
        default: 'text' 
    },
    seen: { 
        type: Boolean, 
        default: false 
    },
    delivered: { 
        type: Boolean, 
        default: false 
    }
}, { timestamps: true });

module.exports = mongoose.model('Message', messageSchema);
