
import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
    {
        sender: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        text: {
            type: String,
            trim: true,
            default: "",
        },
        image: {
            type: String,
            default: "",
        },
    },
    { timestamps: true }
);

const chatSchema = new mongoose.Schema(
    {
        property: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Property",
            required: true,
        },
        buyer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        seller: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        messages: {
            type: [messageSchema],
            default: [],
        },
    },
    { timestamps: true }
);

// One chat per buyer for each property
chatSchema.index(
    { property: 1, buyer: 1 },
    { unique: true }
);

chatSchema.pre("validate", function (next) {
    if (this.buyer && this.seller && this.buyer.equals(this.seller)) {
        this.invalidate("seller", "Buyer and seller cannot be the same user");
    }
    next();
});

const Chat = mongoose.model("Chat", chatSchema);

export default Chat;
