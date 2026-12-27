
import User from "../models/user.model.js";
import { uploadToCloudinary } from "../utils/uploadCloudinary.js";

// GET LOGGED-IN USER PROFILE
export const getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id)
            .select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        return res.status(200).json({
            success: true,
            user,
        });

    } catch (error) {
        console.error("Profile Fetching Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};


// GET PUBLIC USER PROFILE
export const getPublicProfile = async (req, res) => {
    try {
        const { id } = req.params;

        const user = await User.findById(id)
            .select("name profilePic role createdAt");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        return res.status(200).json({
            success: true,
            user,
        });

    } catch (error) {
        console.error("Public Profile Fetching Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};


// UPDATE USER PROFILE
export const updateProfile = async (req, res) => {
    try {
        if (req.fileValidationError) {
            return res.status(400).json({
                success: false,
                message: req.fileValidationError,
            });
        }

        const { name, phone, address, removeProfilePic } = req.body;

        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        if (typeof name === "string") {
            user.name = name.trim();
        }

        if (typeof phone === "string") {
            user.phone = phone.trim();
        }

        if (typeof address === "string") {
            user.address = address.trim();
        }

        if (req.file) {
            const result = await uploadToCloudinary(req.file.buffer, "realEstate/profile-pic");
            if (!result?.secure_url) {
                return res.status(500).json({
                    success: false,
                    message: "Image upload failed",
                });
            }
            user.profilePic = result.secure_url;
        } else if (removeProfilePic === "true" || removeProfilePic === true) {
            user.profilePic = null;
        }

        const updatedUser = await user.save();
        const { password, ...safeUser } = updatedUser.toObject();

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            user: safeUser,
        });
    } catch (error) {
        console.error("Profile Update Error:", error);

        if (error.code === "LIMIT_FILE_SIZE") {
            return res.status(400).json({
                success: false,
                message: "Image size must be 5 MB or less",
            });
        }

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};
