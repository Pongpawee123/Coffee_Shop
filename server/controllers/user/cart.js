import prisma from "../../config/prisma.js";

// 1. ดึงข้อมูลตะกร้าสินค้า (Get Cart)
export const getCart = async (req, res) => {
  try {
    const userId = req.user.id;

    const cart = await prisma.cart.findUnique({
      where: { userId },
      include: {
        products: {
          include: {
            product: { include: { images: true } },
            variant: true
          }
        }
      }
    });

    // ถ้าไม่มีตะกร้า ให้ส่งค่าเริ่มต้นกลับไป
    res.json(cart || { products: [], cartTotal: 0 });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server Error" });
  }
};

// 2. บันทึกตะกร้าสินค้า (Save Cart) - อุดช่องโหว่เรื่องราคาแล้ว
export const saveCart = async (req, res) => {
  try {
    const userId = req.user.id;
    const { items } = req.body; // สิ่งที่ส่งมา: [{ productId, variantId?, count }]

    // เช็กว่ามีของส่งมาไหม
    if (!items?.length) return res.status(400).json({ message: "Cart is empty" });

    let cartTotal = 0;
    const validatedItems = [];

    //  วนลูปเพื่อดึงราคาที่แท้จริงจาก Database
    for (const item of items) {
      let realPrice = 0;

      // กรณีที่ 1: สินค้านี้มีตัวเลือก (Variant)
      if (item.variantId) {
        const variantDb = await prisma.productVariant.findUnique({
          where: { id: item.variantId }
        });
        if (!variantDb) continue; // ถ้าส่ง id มั่วมา ให้ข้าม
        realPrice = variantDb.price;
      }
      // กรณีที่ 2: สินค้าปกติ (ไม่มีตัวเลือก)
      else {
        const productDb = await prisma.product.findUnique({
          where: { id: item.productId }
        });
        if (!productDb) continue;
        realPrice = productDb.price;
      }

      validatedItems.push({
        productId: item.productId,
        variantId: item.variantId || null,
        count: item.count,
        price: realPrice 
      });

      cartTotal += realPrice * item.count;
    }

    const cart = await prisma.cart.upsert({
      where: { userId },
      update: {
        cartTotal,
        products: { deleteMany: {}, create: validatedItems }
      },
      create: {
        userId,
        cartTotal,
        products: { create: validatedItems }
      },
      include: {
        products: {
          include: {
            product: { include: { images: true } },
            variant: true
          }
        }
      }
    });

    res.json({ message: "Cart saved", cart });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server Error" });
  }
};

export const emptyCart = async (req, res) => {
  try {
    const userId = req.user.id;

    await prisma.cart.deleteMany({ where: { userId } });

    res.json({ message: "Cart cleared" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server Error" });
  }
};