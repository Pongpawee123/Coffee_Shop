import prisma from "../../config/prisma.js";

export const createOrder = async (req, res) => {
  try {
    const userId = req.user.id;
    const { paymentProvider = "CASH" } = req.body;

    const cart = await prisma.cart.findUnique({
      where: { userId },
      include: { products: { include: { product: true, variant: true } } }
    });

    if (!cart?.products.length) return res.status(400).json({ message: "Cart is empty" });

    // สร้าง order + payment ใน transaction เดียว
    const order = await prisma.$transaction(async (tx) => {
      const newOrder = await tx.order.create({
        data: {
          userId,
          cartTotal: cart.cartTotal,
          products: {
            create: cart.products.map(item => ({
              productId: item.productId,
              variantId: item.variantId,
              productTitle: item.product.title,
              variantName: item.variant?.name,
              count: item.count,
              price: item.price
            }))
          },
          payment: { create: { provider: paymentProvider } }
        },
        include: { products: true, payment: true }
      });

      // อัพเดต sold ของทุก product พร้อมกัน
      await Promise.all(cart.products.map(item =>
        tx.product.update({
          where: { id: item.productId },
          data: { sold: { increment: item.count } }
        })
      ));

      // ล้าง cart
      await tx.cart.delete({ where: { userId } });

      return newOrder;
    });

    res.status(201).json({ message: "Order created", order });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server Error" });
  }
};

export const getUserOrders = async (req, res) => {
  try {
    const orders = await prisma.order.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: "desc" },
      include: {
        products: { include: { product: { include: { images: true } }, variant: true } },
        payment: true
      }
    });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: "Server Error" });
  }
};