const express = require("express");
const http = require("http");
const cookieParser = require('cookie-parser');
const app = express();
const cors = require('cors');
const PORT = process.env.PORT || 8000;
require("dotenv").config();
const connectDB = require("./src/config/db");
const authRoutes = require("./src/routes/auth");
const allowedOrigins = ['http://localhost:5173'];
const { initializeSocket } = require("./src/sockets/socket");

connectDB();

app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
}));

app.use(cookieParser());
app.use(express.json());
app.use("/api/auth", authRoutes);

app.get('/', (req, res) => {
  res.send("Hello from real time chat app")
})

const server = http.createServer(app);
initializeSocket(server);

server.listen(PORT, () => {
  console.log(`Server started on port ${PORT}`);
})