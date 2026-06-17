import express from "express";
import { authcheck } from "../middleware/authMiddleware.js";
import { adminCheck } from "../middleware/adminMiddleware.js";

import { createCategory, listCategories, updateCategory, deleteCategory } from "../controllers/admin/category.js";
import { createProduct, listProducts, readProduct, updateProduct, deleteProduct } from "../controllers/admin/product.js";
import { getAllOrders, updateOrderStatus, getDashboardStats } from "../controllers/admin/order.js";
import { listUsers, changeUserStatus, changeUserRole } from "../controllers/admin/user.js";

const router = express.Router();
const guard = [authcheck, adminCheck];

// Dashboard
router.get("/admin/dashboard", guard, getDashboardStats);

// Category CRUD
router.get("/admin/category", guard, listCategories);
router.post("/admin/category", guard, createCategory);
router.put("/admin/category/:id", guard, updateCategory);
router.delete("/admin/category/:id", guard, deleteCategory);

// Product CRUD
router.get("/admin/products", guard, listProducts);
router.get("/admin/product/:slug", guard, readProduct);
router.post("/admin/product", guard, createProduct);
router.put("/admin/product/:id", guard, updateProduct);
router.delete("/admin/product/:id", guard, deleteProduct);

// Orders
router.get("/admin/orders", guard, getAllOrders);
router.put("/admin/order/:id/status", guard, updateOrderStatus);

// Users
router.get("/admin/users", guard, listUsers);
router.put("/admin/user/:id/status", guard, changeUserStatus);
router.put("/admin/user/:id/role", guard, changeUserRole);

export default router;