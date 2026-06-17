import express from "express";
import prisma from "../config/prisma.js";
import { listProducts, readProduct } from "../controllers/admin/product.js";

const router = express.Router();

// Public product routes
router.get("/products", listProducts);
router.get("/product/:slug", readProduct);

// Public categories (ไม่ต้อง auth — ShopPage ต้องใช้)
router.get("/categories", async (req, res) => {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { products: { where: { isDeleted: false, isPublished: true } } } } }
    });
    res.json(categories);
  } catch (err) {
    res.status(500).json({ message: "Server Error" });
  }
});


router.post("/product/search", async (req, res) => {
  try {
    const {
      keyword,
      categoryId,
      minPrice,
      maxPrice,
      sort = "newest",
      page = 1,
      limit = 12
    } = req.body;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const sortMap = {
      newest:      { createdAt: "desc" },
      oldest:      { createdAt: "asc" },
      "price-asc": { price: "asc" },
      "price-desc":{ price: "desc" },
      popular:     { sold: "desc" }
    };

    const where = {
      isDeleted: false,
      isPublished: true,
      ...(keyword    && { title: { contains: keyword } }),
      ...(categoryId && { categoryId: parseInt(categoryId) }),
      ...((minPrice || maxPrice) && {
        price: {
          ...(minPrice && { gte: parseFloat(minPrice) }),
          ...(maxPrice && { lte: parseFloat(maxPrice) })
        }
      })
    };

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        skip,
        take: parseInt(limit),
        orderBy: sortMap[sort] ?? sortMap.newest,
        include: { category: true, images: true, variants: true }
      }),
      prisma.product.count({ where })
    ]);

    res.json({
      products,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / parseInt(limit))
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server Error" });
  }
});

export default router;