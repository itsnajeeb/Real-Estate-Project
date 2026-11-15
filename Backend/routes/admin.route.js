import express from 'express';
import { authorize, protect } from '../middlewares/auth.middleware.js';
import {  adminDeleteProperty, approveSeller, deleteUser, getAllInquiries, getAllProperties, getAllUsers, getDashboardStats, getPendingSellers, toggleBlockUser } from '../controllers/admin.controller.js';

const adminRouter = express.Router();

adminRouter.use(protect, authorize("admin"));

adminRouter.get("/users", getAllUsers);
adminRouter.patch("/users/:id/block", toggleBlockUser);

adminRouter.delete("/users/:id", deleteUser);
adminRouter.get("/properties", getAllProperties);

adminRouter.delete("/properties/:id", adminDeleteProperty);
adminRouter.get("/inquiries", getAllInquiries);

adminRouter.get("/stats", getDashboardStats);
adminRouter.get("/pending-seller", getPendingSellers );

adminRouter.get("/approve–seller/:id",approveSeller);

export default adminRouter;
