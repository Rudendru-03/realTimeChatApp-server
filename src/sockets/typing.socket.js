const User = require("../models/user");

module.exports = (io, socket) => {
    socket.on("typing", async ({ receiverId }) => {
        try {
            const receiver = await User.findById(receiverId);
            if (receiver && receiver.socketId) {
                io.to(receiver.socketId).emit("userTyping", { userId: socket.user.id });
            }
        } catch (error) {
            console.error("Error in typing event:", error);
        }
    });

    socket.on("stopTyping", async ({ receiverId }) => {
        try {
            const receiver = await User.findById(receiverId);
            if (receiver && receiver.socketId) {
                io.to(receiver.socketId).emit("userStopTyping", { userId: socket.user.id });
            }
        } catch (error) {
            console.error("Error in stopTyping event:", error);
        }
    });
};
