const mongoose = require("mongoose");

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("mongoDB connected successfully");
    } catch (err) {
        console.log("Error while connecting to DB: ", err);
        process.exit(1);
    }
};

module.exports = connectDB;