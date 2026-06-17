import express from "express";
import { authcheck } from "../middleware/authMiddleware.js";
import { getCart, saveCart, emptyCart } from "../controllers/user/cart.js";
import { createOrder, getUserOrders } from "../controllers/user/order.js";
import { getProfile, updateProfile, addAddress } from "../controllers/user/profile.js";

const router = express.Router();

// Profile
router.get("/user/profile", authcheck, getProfile);
router.put("/user/profile", authcheck, updateProfile);
router.post("/user/address", authcheck, addAddress);

// Cart
router.get("/user/cart", authcheck, getCart);
router.post("/user/cart", authcheck, saveCart);
router.delete("/user/cart", authcheck, emptyCart);

// Orders
router.post("/user/order", authcheck, createOrder);
router.get("/user/orders", authcheck, getUserOrders);

export default router;