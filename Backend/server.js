
import express from "express";
import cors from "cors";
import http from "http";
import "dotenv/config";

import connectDB from "./config/db.js";

import authRouter from "./routes/auth.route.js";
import userRouter from "./routes/user.routes.js";
import propertyRouter from "./routes/property.route.js";
import inquiryRouter from "./routes/inquiry.route.js";
import wishlistRouter from "./routes/wishlisht.route.js";
import contactRouter from "./routes/contact.route.js";
import adminRouter from "./routes/admin.route.js";
import chatRouter from "./routes/chat.route.js";

import { Server } from "socket.io";

const app = express();
const PORT = process.env.PORT || 5000;

// Database
connectDB();

const allowedOrigins = [
    "http://localhost:5173",
];

// CORS
app.use(
    cors({
        origin: (origin, callback) => {
            if (!origin || allowedOrigins.includes(origin)) {
                return callback(null, true);
            }

            return callback(new Error("Not allowed by CORS"));
        },
        credentials: true,
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
        allowedHeaders: ["Content-Type", "Authorization"],
    })
);

// Body parsers
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Routes
app.use("/api/auth", authRouter);
app.use("/api/user", userRouter);
app.use("/api/property", propertyRouter);
app.use("/api/inquiry", inquiryRouter);
app.use("/api/wishlist", wishlistRouter);
app.use("/api/chat", chatRouter);
app.use("/api/contact", contactRouter);
app.use("/api/admin", adminRouter);

app.get("/", (req, res) => {
    res.send("API Working....");
});

// HTTP Server
const server = http.createServer(app);

// Socket.IO Setup
const io = new Server(server, {
    cors: {
        origin: allowedOrigins,
        methods: ["GET", "POST"],
        credentials: true,
    },
});

// Socket Connection
io.on("connection", (socket) => {
    console.log("User connected:", socket.id);

    // Join Chat Room
    socket.on("joinChat", (chatId) => {
        socket.join(chatId);
        console.log(`User joined chat: ${chatId}`);
    });

    // Send Message
    socket.on("sendMessage", (data) => {
        io.to(data.chatId).emit("receiveMessage", data);
    });

    // Disconnect
    socket.on("disconnect", () => {
        console.log("User disconnected:", socket.id);
    });
});

// Start Server
server.listen(PORT, () => {
    console.log(`Server Started on http://localhost:${PORT}`);
});
