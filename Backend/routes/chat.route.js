
import express from "express";

import {
    startChat,
    sendMessage,
    getUserChats,
    getChatMessages,
    deleteChat,
    deleteMessage,
} from "../controllers/chat.controller.js";

import { protect } from "../middlewares/auth.middleware.js";

const chatRouter = express.Router();

// All chat routes require authentication
chatRouter.use(protect);

// Start a new chat or get an existing chat
chatRouter.post("/start", startChat);

// Send a message
chatRouter.post("/send", sendMessage);

// Get all chats of logged-in user
chatRouter.get("/user", getUserChats);

// Get messages of a particular chat
chatRouter.get("/:chatId", getChatMessages);

// Delete a complete chat
chatRouter.delete("/:chatId", deleteChat);

// Delete a specific message
chatRouter.delete("/:chatId/message/:messageId", deleteMessage);

export default chatRouter;


























// THis is old code

// import express from 'express';
// import Chat from '../models/chat.model';

// const chatRouter = express.Router();

// chatRouter.post("/start", async (req, res) => {
//     try {
//         const { propertyId, sellerId, buyerId: providedBuyerId } = req.body;
//         let buyerId, finalSellerId;
//         if (req.user.role === "seller") {
//             buyerId = providedBuyerId;
//             finalSellerId = req.user._id;
//         }
//         else {
//             buyerId = req.user._id;
//             finalSellerId = sellerId
//         }
//         if (!buyerId || !finalSellerId) {
//             return res.status(400).json({
//                 message: "Missing buyer or seller Id"
//             });
//         }
//         // Check for an existing chat btw this buyer and seller
//         let chat = await Chat.findOne({
//             buyer: buyerId,
//             seller: finalSellerId
//         });
//         if (!chat) {
//             chat = await Chat.create({
//                 property: propertyId, //Initial Property Context
//                 buyer: buyerId,
//                 seller: sellerId,
//                 message: []
//             })
//         }

//         chat = await Chat.findById(chat._id)
//             .populate("buyer", "name email profilePic")
//             .populate("seller", "name email profilePic")
//             .populate("property", "title price images");
//         res.json(chat)

//     } catch (error) {
//         console.error("Something error in chating", error.message);

//         return res.status(500).json({
//             success: false,
//             message: "Internal server error"
//         });
//     }
// })


// // To Send Message
// chatRouter.post("/send", async (req, res) => {
//     try {
//         const { chatId, text, image } = req.body;
//         const userId = req.user.id;

//         const chat = await Chat.findById(chatId);
//         if (!chat) {
//             return res.status(404).json({
//                 message: "Chat Not Found!"
//             });
//         }
//         // Ensure sender is part of this chat
//         if (chat.buyer.toString() !== userId && chat.seller.toString() !== userId) {
//             return res.status(403).json({
//                 message: "Not Authorized to send message in this chat"
//             });
//         }

//         const newMessage = {
//             sender: userId,
//             text,
//             image,
//             createdAt: new Date()
//         };
//         chat.messages.push(newMessage);
//         await chat.save();

//         const savedMessage = chat.messages[chat.messages.length - 1];
//         res.json({ chat, newMessage: savedMessage });

//     } catch (error) {
//         console.error("Something error in Sending Message", error.message);

//         return res.status(500).json({
//             success: false,
//             message: "Internal server error"
//         });
//     }
// })

// // To get chats for user(all)
// chatRouter.get("/user", async (req, res) => {
//     try {
//         const userId = req.user._id;
//         const chats = await Chat.find({
//             $or: [{ buyer: userId }, { seller: userId }]
//         })
//             .populate("buyer", "name email profilePic")
//             .populate("seller", "name email profilePic")
//             .populate("property", "title price images")
//             .sort({ updatedAt: -1 })
//         res.json(chats)
//     } catch (error) {
//         console.error("Something error in Sending Message", error.message);

//         return res.status(500).json({
//             success: false,
//             message: "Internal server error"
//         });
//     }
// })

// // To get chat message
// chatRouter.get("/:chatId", async (req, res) => {
//     try {
//         const chat = await Chat.findById(req.params.chatId).populate(
//             "messages.sender",
//             "name profilePic"
//         );
//         if (!chat) return res.status(404).json({ message: "Chat Not Found" });

//         const userId = req.user._id.toString();
//         if (chat.buyer.toString() !== userId && chat.seller.toString() !== userId) {
//             return res.status(403).json({
//                 message: "You are not authorized"
//             })
//         }

//         res.json(chat)

//     } catch (error) {

//     }
// })


// // To Delete an entire chat
// chatRouter.delete("/:chatId", async (req, res) => {
//     try {
//         const userId = req.user._id;
//         const chat = await Chat.findById(req.params.chatId);
//         if (!chat) return res.status(404).json({
//             message: "Chat not found"
//         })


//         // now we ensure the user is part of the chat

//         if (chat.buyer.toString() !== userId.toString() &&
//             chat.seller.toString() !== userId.toString()) {
//             return res.status(403).json({
//                 message: "Not Authorized"
//             })
//         }

//         await Chat.findByIdAndDelete(req.params.chatId);
//         res.json({ message: "Chat deleted Successfully" })

//     } catch (error) {

//     }
// })


// // To delete a specific chat
// chatRouter.delete("/:chatId/message/:messageId", async (req, res) => {
//     try {
//         const userId = req.user._id;
//         const chat = await Chat.findById(req.params.chatId);

//         if (!chat) return res.json({ message: "Chat Not Found!" })

//         const message = chat.messages.id(req.params.messageId);
//         if (!message) return res.status(404).json({ message: "Chat not found" })

//         // Only sender can delete their message
//         if (message.sender.toString() !== userId.toString()) {
//             return res.status(403).json({
//                 message: "Not Authorized to delete this message"
//             })
//         }

//         chat.messages.pull(req.params.messageId);
//         await chat.save()
//         res.json({ message: "Message Deleted Successfully", chat })


//     } catch (error) {

//     }
// })