import mongoose from "mongoose";
import User from "../models/user.model.js";
import Property from "../models/property.model.js";
import Inquiry from "../models/inquiry.model.js";
import cloudinary from "../config/cloudinary.js";

// Get all users (Admin)
export const getAllUsers = async (req, res) => {
    try {
        const users = await User.find()
            .select("-password -resetPasswordToken -resetPasswordExpire")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            message: "All users fetched successfully",
            count: users.length,
            users
        });

    } catch (error) {
        console.error("Get All Users Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};


// Block / Unblock User (Admin)
export const toggleBlockUser = async (req, res) => {
    try {
        const { id } = req.params;

        const user = await User.findById(id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        // Prevent admin from blocking their own account
        if (user._id.toString() === req.user._id.toString()) {
            return res.status(400).json({
                success: false,
                message: "You cannot block your own account"
            });
        }

        // Toggle block status
        user.isBlocked = !user.isBlocked;

        await user.save();

        return res.status(200).json({
            success: true,
            message: user.isBlocked
                ? "User blocked successfully"
                : "User unblocked successfully",
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                isBlocked: user.isBlocked
            }
        });

    } catch (error) {
        console.error("Toggle Block User Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};


// Get all blocked users (Admin)
export const getAllBlockedUsers = async (req, res) => {
    try {
        const blockedUsers = await User.find({ isBlocked: true })
            .select("-password -resetPasswordToken -resetPasswordExpire")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            message: "Blocked users fetched successfully",
            count: blockedUsers.length,
            blockedUsers
        });

    } catch (error) {
        console.error("Get Blocked Users Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch blocked users"
        });
    }
};


// DELETE USER (ADMIN)
export const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;

        // Validate user ID
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID",
            });
        }

        // Find user
        const user = await User.findById(id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        // Prevent admin from deleting their own account
        if (user._id.toString() === req.user._id.toString()) {
            return res.status(400).json({
                success: false,
                message: "You cannot delete your own account",
            });
        }

        // Delete user
        await User.findByIdAndDelete(id);

        return res.status(200).json({
            success: true,
            message: "User deleted successfully",
        });

    } catch (error) {
        console.error("DELETE_USER_ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error while deleting user",
        });
    }
};


// ADMIN GET ALL PROPERTIES
export const getAllProperties = async (req, res) => {
    try {
        const {
            page = 1,
            limit = 10,
            search,
            status,
            propertyType,
        } = req.query;

        const currentPage = Math.max(1, Number(page) || 1);
        const pageLimit = Math.min(50, Math.max(1, Number(limit) || 10));

        const query = {};

        // Search properties by title, city or area
        if (search) {
            const searchRegex = new RegExp(
                search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
                "i"
            );

            query.$or = [
                { title: searchRegex },
                { city: searchRegex },
                { area: searchRegex },
            ];
        }

        // Filter by status
        if (status) {
            query.status = status;
        }

        // Filter by property type
        if (propertyType) {
            query.propertyType = propertyType;
        }

        const skip = (currentPage - 1) * pageLimit;

        // Fetch properties and count simultaneously
        const [properties, totalProperties] = await Promise.all([
            Property.find(query)
                .populate("seller", "name email phone profilePic")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(pageLimit)
                .lean(),

            Property.countDocuments(query),
        ]);

        return res.status(200).json({
            success: true,
            message: "All properties fetched successfully",
            stats: {
                totalProperties,
                currentPage,
                totalPages: Math.ceil(totalProperties / pageLimit),
                pageLimit,
            },
            properties,
        });

    } catch (error) {
        console.error("ADMIN_GET_ALL_PROPERTIES_ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error while fetching properties",
        });
    }
};


// ADMIN DELETE PROPERTY
export const adminDeleteProperty = async (req, res) => {
    try {
        const { id } = req.params;

        // Validate property ID
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid property ID",
            });
        }

        // Find property
        const property = await Property.findById(id);

        if (!property) {
            return res.status(404).json({
                success: false,
                message: "Property not found",
            });
        }

        // Delete property from MongoDB
        await Property.findByIdAndDelete(id);

        // Delete images from Cloudinary
        const cleanupResults = await Promise.allSettled(
            (property.images || []).map(async (imageUrl) => {
                const url = new URL(imageUrl);
                const parts = url.pathname.split("/");
                const uploadIndex = parts.indexOf("upload");

                if (uploadIndex === -1) return;

                let imageParts = parts.slice(uploadIndex + 1);

                // Remove Cloudinary version
                const versionIndex = imageParts.findIndex(
                    (part) => /^v\d+$/.test(part)
                );

                if (versionIndex !== -1) {
                    imageParts = imageParts.slice(versionIndex + 1);
                }

                // Remove file extension
                const lastIndex = imageParts.length - 1;

                imageParts[lastIndex] = imageParts[lastIndex]
                    .replace(/\.[^/.]+$/, "");

                const publicId = imageParts.join("/");

                return cloudinary.uploader.destroy(publicId);
            })
        );

        const failedDeletions = cleanupResults.filter(
            (result) => result.status === "rejected"
        );

        return res.status(200).json({
            success: true,
            message: "Property deleted successfully",
            cloudinaryCleanup:
                failedDeletions.length === 0
                    ? "All images deleted"
                    : "Some images could not be deleted",
        });

    } catch (error) {
        console.error("ADMIN_DELETE_PROPERTY_ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error while deleting property",
        });
    }
};


// ADMIN GET ALL INQUIRIES
export const getAllInquiries = async (req, res) => {
    try {
        const {
            page = 1,
            limit = 10,
            search,
            status,
        } = req.query;

        const currentPage = Math.max(1, Number(page) || 1);
        const pageLimit = Math.min(50, Math.max(1, Number(limit) || 10));

        const query = {};

        // Filter by inquiry status
        if (status) {
            query.status = status;
        }

        // Search by inquiry message
        if (search) {
            query.message = {
                $regex: search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
                $options: "i",
            };
        }

        const skip = (currentPage - 1) * pageLimit;

        // Fetch inquiries and total count
        const [inquiries, totalInquiries] = await Promise.all([
            Inquiry.find(query)
                .populate("buyer", "name email phone profilePic")
                .populate("seller", "name email phone profilePic")
                .populate(
                    "property",
                    "title price images city area propertyType status"
                )
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(pageLimit)
                .lean(),

            Inquiry.countDocuments(query),
        ]);

        return res.status(200).json({
            success: true,
            message: "All inquiries fetched successfully",

            stats: {
                totalInquiries,
                currentPage,
                totalPages: Math.ceil(totalInquiries / pageLimit),
                pageLimit,
            },

            inquiries,
        });

    } catch (error) {
        console.error("ADMIN_GET_ALL_INQUIRIES_ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error while fetching inquiries",
        });
    }
};

// ADMIN DASHBOARD STATISTICS
export const getDashboardStats = async (req, res) => {
    try {
        const [
            totalUsers,
            totalSellers,
            totalBuyers,
            totalProperties,
            availableProperties,
            soldProperties,
            totalInquiries,
            pendingInquiries,
            totalViews,
            recentProperties,
            recentInquiries,
            recentUsers,
        ] = await Promise.all([

            // Total users
            User.countDocuments(),

            // Total sellers
            User.countDocuments({ role: "seller" }),

            // Total buyers
            User.countDocuments({ role: "buyer" }),

            // Total properties
            Property.countDocuments(),

            // Available properties
            Property.countDocuments({ status: "sale" }),

            // Sold properties
            Property.countDocuments({ status: "sold" }),

            // Total inquiries
            Inquiry.countDocuments(),

            // Pending inquiries
            Inquiry.countDocuments({ status: "pending" }),

            // Total property views
            Property.aggregate([
                {
                    $group: {
                        _id: null,
                        totalViews: {
                            $sum: { $ifNull: ["$views", 0] },
                        },
                    },
                },
            ]),

            // Recent properties
            Property.find()
                .populate("seller", "name email")
                .sort({ createdAt: -1 })
                .limit(5)
                .lean(),

            // Recent inquiries
            Inquiry.find()
                .populate("buyer", "name email")
                .populate("property", "title price")
                .sort({ createdAt: -1 })
                .limit(5)
                .lean(),

            // Recent users
            User.find()
                .select("-password")
                .sort({ createdAt: -1 })
                .limit(5)
                .lean(),
        ]);

        const totalPropertyViews = totalViews[0]?.totalViews || 0;

        return res.status(200).json({
            success: true,
            message: "Dashboard statistics fetched successfully",

            stats: {
                users: {
                    total: totalUsers,
                    sellers: totalSellers,
                    buyers: totalBuyers,
                },

                properties: {
                    total: totalProperties,
                    available: availableProperties,
                    sold: soldProperties,
                },

                inquiries: {
                    total: totalInquiries,
                    pending: pendingInquiries,
                },

                totalPropertyViews,
            },

            recentActivity: {
                properties: recentProperties,
                inquiries: recentInquiries,
                users: recentUsers,
            },
        });

    } catch (error) {
        console.error("ADMIN_DASHBOARD_STATS_ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error while fetching dashboard statistics",
        });
    }
};


// GET PENDING SELLER ACCOUNTS
export const getPendingSellers = async (req, res) => {
    try {
        const sellers = await User.find({
            role: "seller",
            isApproved: false,
        })
            .select("-password")
            .sort({ createdAt: -1 })
            .lean();

        return res.status(200).json({
            success: true,
            message: "Pending seller accounts fetched successfully",
            count: sellers.length,
            sellers,
        });

    } catch (error) {
        console.error("GET_PENDING_SELLERS_ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error while fetching pending sellers",
        });
    }
};


export const approveSeller = async (req, res) => {
    try {
        const { id } = req.params;

        // Validate seller ID
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid seller ID",
            });
        }

        // Find seller
        const seller = await User.findOne({
            _id: id,
            role: "seller",
        });

        if (!seller ) {
            return res.status(404).json({
                success: false,
                message: "Seller account not found",
            });
        }

        // Check if already approved
        if (seller.isApproved) {
            return res.status(400).json({
                success: false,
                message: "Seller account is already approved",
            });
        }

        // Approve seller
        seller.isApproved = true;
        await seller.save();

        const approvedSeller = await User.findById(id).select("-password");

        return res.status(200).json({
            success: true,
            message: "Seller account approved successfully",
            seller: approvedSeller,
        });

    } catch (error) {
        console.error("APPROVE_SELLER_ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};