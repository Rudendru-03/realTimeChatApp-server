const User = require("../models/user");

module.exports = (io, socket) => {
    // Logic to run when the user connects
    const handleConnection = async () => {
        console.log(`User connected: ${socket.user.id} (socket id: ${socket.id})`);
        try {
            await User.findByIdAndUpdate(socket.user.id, {
                isOnline: true,
                socketId: socket.id
            });
            socket.broadcast.emit('userOnline', { userId: socket.user.id });
        } catch (err) {
            console.error("Error updating user online status:", err);
        }
    };

    // Logic to run when the user disconnects
    const handleDisconnect = async () => {
        console.log(`User disconnected: ${socket.user.id} (socket id: ${socket.id})`);
        try {
            await User.findByIdAndUpdate(socket.user.id, {
                isOnline: false,
                socketId: null,
                lastSeen: new Date()
            });
            socket.broadcast.emit('userOffline', { userId: socket.user.id });
        } catch (err) {
            console.error("Error updating user offline status:", err);
        }
    };

    // Execute the connection logic immediately
    handleConnection();

    // Register the disconnect listener
    socket.on("disconnect", handleDisconnect);
};
