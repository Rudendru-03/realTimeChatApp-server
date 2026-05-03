const Conversation = require("../models/conversation");
const Message = require("../models/message");
const User = require("../models/user");

module.exports = (io, socket) => {
    socket.on("sendMessage", async (data) => {
        try {
            const { receiverId, text, messageType = 'text' } = data;
            const senderId = socket.user.id;

            if (!receiverId || (!text && messageType === 'text')) {
                return socket.emit("messageError", { message: "Receiver ID and text are required" });
            }

            // 1. Find or create conversation between the two users
            let conversation = await Conversation.findOne({
                participants: { $all: [senderId, receiverId] }
            });

            if (!conversation) {
                conversation = await Conversation.create({
                    participants: [senderId, receiverId]
                });
            }

            // 2. Create the message document
            const newMessage = await Message.create({
                conversationId: conversation._id,
                sender: senderId,
                text,
                messageType
            });

            // 3. Update conversation's lastMessage reference
            conversation.lastMessage = newMessage._id;
            await conversation.save();

            // 4. Look up receiver's current socketId
            const receiver = await User.findById(receiverId);
            
            if (receiver && receiver.socketId) {
                // Emit message to the receiver instantly
                io.to(receiver.socketId).emit("receiveMessage", newMessage);
            }
            
            // Acknowledge the message was sent successfully to the sender
            socket.emit("messageSent", newMessage);

        } catch (error) {
            console.error("Error in sendMessage socket event:", error);
            socket.emit("messageError", { message: "Failed to send message" });
        }
    });
};
