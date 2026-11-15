
import mongoose from "mongoose";
import Chat from "../models/chat.model.js";
import Property from "../models/property.model.js";
import User from "../models/user.model.js";

// START CHAT
export const startChat = async (req, res) => {
    try {
        const { propertyId, buyerId: providedBuyerId } = req.body;

        const userId = req.user._id;

        if (!mongoose.Types.ObjectId.isValid(propertyId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid property ID",
            });
        }

        const property = await Property.findById(propertyId);

        if (!property) {
            return res.status(404).json({
                success: false,
                message: "Property not found",
            });
        }

        let buyerId;
        let sellerId;

        if (req.user.role === "seller") {
            // Seller starts chat with a buyer
            if (!mongoose.Types.ObjectId.isValid(providedBuyerId)) {
                return res.status(400).json({
                    success: false,
                    message: "Valid buyer ID is required",
                });
            }

            // Ensure this property belongs to the logged-in seller
            if (property.seller.toString() !== userId.toString()) {
                return res.status(403).json({
                    success: false,
                    message: "You are not the owner of this property",
                });
            }

            const buyer = await User.findOne({
                _id: providedBuyerId,
                role: "buyer",
            });

            if (!buyer) {
                return res.status(404).json({
                    success: false,
                    message: "Buyer not found",
                });
            }

            buyerId = buyer._id;
            sellerId = userId;

        } else if (req.user.role === "buyer") {
            // Buyer starts chat with the property's seller
            buyerId = userId;
            sellerId = property.seller;

        } else {
            return res.status(403).json({
                success: false,
                message: "Only buyers and sellers can start a chat",
            });
        }

        if (buyerId.toString() === sellerId.toString()) {
            return res.status(400).json({
                success: false,
                message: "You cannot start a chat with yourself",
            });
        }

        // Find existing chat for this buyer and property
        let chat = await Chat.findOne({
            property: propertyId,
            buyer: buyerId,
        });

        // Create chat if it doesn't exist
        if (!chat) {
            try {
                chat = await Chat.create({
                    property: propertyId,
                    buyer: buyerId,
                    seller: sellerId,
                    messages: [],
                });
            } catch (error) {
                // Handles simultaneous requests creating the same chat
                if (error.code !== 11000) throw error;

                chat = await Chat.findOne({
                    property: propertyId,
                    buyer: buyerId,
                });
            }
        }

        const populatedChat = await Chat.findById(chat._id)
            .populate("buyer", "name email profilePic")
            .populate("seller", "name email profilePic")
            .populate("property", "title price images");

        return res.status(200).json({
            success: true,
            message: "Chat started successfully",
            chat: populatedChat,
        });

    } catch (error) {
        console.error("START_CHAT_ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};


// SEND MESSAGE
export const sendMessage = async (req, res) => {
    try {
        const { chatId, text, image } = req.body;

        const userId = req.user._id;

        if (!mongoose.Types.ObjectId.isValid(chatId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid chat ID",
            });
        }

        if (!(text?.trim()) && !image) {
            return res.status(400).json({
                success: false,
                message: "Message text or image is required",
            });
        }

        const chat = await Chat.findById(chatId);

        if (!chat) {
            return res.status(404).json({
                success: false,
                message: "Chat not found",
            });
        }

        // Check chat membership
        const isMember =
            chat.buyer.toString() === userId.toString() ||
            chat.seller.toString() === userId.toString();

        if (!isMember) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to send messages",
            });
        }

        chat.messages.push({
            sender: userId,
            text: text?.trim() || "",
            image: image || "",
        });

        await chat.save();

        const savedMessage = chat.messages[chat.messages.length - 1];

        return res.status(201).json({
            success: true,
            message: "Message sent successfully",
            newMessage: savedMessage,
        });

    } catch (error) {
        console.error("SEND_MESSAGE_ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};


// GET ALL CHATS FOR LOGGED-IN USER
export const getUserChats = async (req, res) => {
    try {
        const userId = req.user._id;

        const chats = await Chat.find({
            $or: [
                { buyer: userId },
                { seller: userId },
            ],
        })
            .populate("buyer", "name email profilePic")
            .populate("seller", "name email profilePic")
            .populate("property", "title price images")
            .sort({ updatedAt: -1 });

        return res.status(200).json({
            success: true,
            count: chats.length,
            chats,
        });

    } catch (error) {
        console.error("GET_USER_CHATS_ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};


// GET SINGLE CHAT AND MESSAGES
export const getChatMessages = async (req, res) => {
    try {
        const { chatId } = req.params;
        const userId = req.user._id;

        if (!mongoose.Types.ObjectId.isValid(chatId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid chat ID",
            });
        }

        const chat = await Chat.findById(chatId)
            .populate("buyer", "name email profilePic")
            .populate("seller", "name email profilePic")
            .populate("property", "title price images")
            .populate("messages.sender", "name profilePic");

        if (!chat) {
            return res.status(404).json({
                success: false,
                message: "Chat not found",
            });
        }

        const isMember =
            chat.buyer._id.toString() === userId.toString() ||
            chat.seller._id.toString() === userId.toString();

        if (!isMember) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to view this chat",
            });
        }

        return res.status(200).json({
            success: true,
            chat,
        });

    } catch (error) {
        console.error("GET_CHAT_MESSAGES_ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};


// DELETE ENTIRE CHAT
export const deleteChat = async (req, res) => {
    try {
        const { chatId } = req.params;
        const userId = req.user._id;

        if (!mongoose.Types.ObjectId.isValid(chatId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid chat ID",
            });
        }

        const chat = await Chat.findById(chatId);

        if (!chat) {
            return res.status(404).json({
                success: false,
                message: "Chat not found",
            });
        }

        const isMember =
            chat.buyer.toString() === userId.toString() ||
            chat.seller.toString() === userId.toString();

        if (!isMember) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to delete this chat",
            });
        }

        await Chat.findByIdAndDelete(chatId);

        return res.status(200).json({
            success: true,
            message: "Chat deleted successfully",
        });

    } catch (error) {
        console.error("DELETE_CHAT_ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};


// DELETE SPECIFIC MESSAGE
export const deleteMessage = async (req, res) => {
    try {
        const { chatId, messageId } = req.params;
        const userId = req.user._id;

        if (
            !mongoose.Types.ObjectId.isValid(chatId) ||
            !mongoose.Types.ObjectId.isValid(messageId)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid chat or message ID",
            });
        }

        const chat = await Chat.findById(chatId);

        if (!chat) {
            return res.status(404).json({
                success: false,
                message: "Chat not found",
            });
        }

        // Ensure user belongs to this chat
        const isMember =
            chat.buyer.toString() === userId.toString() ||
            chat.seller.toString() === userId.toString();

        if (!isMember) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized",
            });
        }

        const message = chat.messages.id(messageId);

        if (!message) {
            return res.status(404).json({
                success: false,
                message: "Message not found",
            });
        }

        // Only message sender can delete it
        if (message.sender.toString() !== userId.toString()) {
            return res.status(403).json({
                success: false,
                message: "You can only delete your own messages",
            });
        }

        chat.messages.pull({ _id: messageId });
        await chat.save();

        return res.status(200).json({
            success: true,
            message: "Message deleted successfully",
            chat,
        });

    } catch (error) {
        console.error("DELETE_MESSAGE_ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};
