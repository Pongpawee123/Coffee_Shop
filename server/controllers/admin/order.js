import prisma from "../../config/prisma.js";

export const getAllOrders = async (req, res) => {
    try {
        const { status, page = 1, limit = 20 } = req.query;
        const skip = (parseInt(page) - 1) * parseInt(limit);

        const where = status ? { orderStatus: status } : {};

        const [orders, total] = await Promise.all([
            prisma.order.findMany({
                where,
                skip,
                take: parseInt(limit),
                orderBy: { createdAt: "desc" },
                include: {
                    user: { select: { id: true, name: true, email: true } },
                    products: { include: { product: { include: { images: true } }, variant: true } },
                    payment: true
                }
            }),
            prisma.order.count({ where })
        ]);

        res.json({ orders, total, page: parseInt(page), totalPages: Math.ceil(total / limit) });
    } catch (err) {
        res.status(500).json({ message: "Server Error" });
    }
};

export const updateOrderStatus = async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        const { orderStatus } = req.body; // รับค่า orderStatus มาจาก Postman

        // เช็กว่ามีส่งสถานะมาไหม
        if (!orderStatus) {
            return res.status(400).json({ message: "orderStatus is required" });
        }

        // สั่งอัปเดตสถานะ
        const order = await prisma.order.update({
            where: { id },
            data: { orderStatus }
        });

        res.json({ message: "Order status updated", order });
    } catch (err) {
        console.error(err); // พิมพ์ Error ลง Terminal ให้เราเห็น

        // ดักจับกรณีใส่ ID ออเดอร์ที่ไม่มีอยู่จริง
        if (err.code === "P2025") return res.status(404).json({ message: "Order not found" });

        res.status(500).json({ message: "Server Error" });
    }
};

export const getDashboardStats = async (req, res) => {
    try {
        const [totalOrders, totalRevenue, totalProducts, totalUsers, recentOrders, topProducts] =
            await Promise.all([
                prisma.order.count(),
                prisma.order.aggregate({
                    where: { orderStatus: { in: ["PAID", "COMPLETED"] } },
                    _sum: { cartTotal: true }
                }),
                prisma.product.count({ where: { isDeleted: false } }),
                prisma.user.count(),
                prisma.order.findMany({
                    take: 5,
                    orderBy: { createdAt: "desc" },
                    include: { user: { select: { name: true, email: true } } }
                }),
                prisma.product.findMany({
                    where: { isDeleted: false },
                    orderBy: { sold: "desc" },
                    take: 5,
                    include: { images: true }
                })
            ]);

        res.json({
            stats: {
                totalOrders,
                totalRevenue: totalRevenue._sum.cartTotal || 0,
                totalProducts,
                totalUsers
            },
            recentOrders,
            topProducts
        });
    } catch (err) {
        res.status(500).json({ message: "Server Error" });
    }
};