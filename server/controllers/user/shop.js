import prisma from "../../config/prisma.js";

// ==========================================
// 1. เพิ่มสินค้าลงตะกร้า (Add to Cart)
// ==========================================
export const addToCart = async (req, res) => {
  try {
    // หน้าบ้านจะส่งข้อมูล Array ของสินค้ามา เช่น [{ productId: 1, count: 2 }, { productId: 2, count: 1 }]
    const { cart } = req.body; 
    
    // ดึง ID ของลูกค้าที่ Login อยู่ (ค่านี้จะได้มาจาก authcheck Middleware)
    const userId = req.user.id;

    // 1. ลบตะกร้าเก่าทิ้งก่อน (ถ้ามี) เพื่อเตรียมสร้างตะกร้าใบใหม่ที่อัปเดตล่าสุด
    await prisma.cart.deleteMany({ where: { userId } });

    let products = [];
    let cartTotal = 0;

    // 2. 🚨 กฎเหล็กของ Backend: "ห้ามเชื่อราคาที่หน้าบ้านส่งมาเด็ดขาด" (กันคนแฮกแก้ราคา)
    // เราจะต้องวนลูปเอา productId ไปค้นหาราคาของจริงจาก Database เสมอ
    for (const item of cart) {
      const productDb = await prisma.product.findUnique({
        where: { id: item.productId }
      });

      if (!productDb) continue; // ถ้าส่ง id สินค้ามั่วมา ให้ข้ามชิ้นนี้ไป

      // ประกอบร่างข้อมูลเตรียมบันทึกลง ProductOnCart
      products.push({
        productId: productDb.id,
        count: item.count,
        price: productDb.price // ใช้ราคาจริงจาก Database!
      });
      
      // บวกราคารวมของตะกร้า (ราคา * จำนวนชิ้น)
      cartTotal += (productDb.price * item.count);
    }

    // 3. สร้างตะกร้าใหม่ลง Database
    const newCart = await prisma.cart.create({
      data: {
        userId,
        cartTotal,
        // ท่าไม้ตาย Prisma: สร้างเรคคอร์ดในตารางลูก (ProductOnCart) ไปพร้อมกันเลย
        products: { create: products } 
      },
      include: { products: true } // ตอนตอบกลับ ให้แนบรายการสินค้าในตะกร้ากลับไปให้หน้าบ้านดูด้วย
    });

    res.status(201).json({ message: "Added to cart successfully", cart: newCart });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server Error" });
  }
};

// ==========================================
// 2. ยืนยันการสั่งซื้อ (Checkout / Place Order)
// ==========================================
export const createOrder = async (req, res) => {
  try {
    const userId = req.user.id;

    // 1. ไปดึงข้อมูลตะกร้าล่าสุดของลูกค้ารายนี้ออกมา
    // include ตาราง product มาด้วย เพราะเดี๋ยวเราต้องเอา "ชื่อสินค้า (title)" ไปเซฟลงบิลออเดอร์
    const userCart = await prisma.cart.findUnique({
      where: { userId },
      include: { products: { include: { product: true } } }
    });

    // ถ้าไม่มีตะกร้า หรือในตะกร้าไม่มีของ ให้เตะกลับ
    if (!userCart || userCart.products.length === 0) {
      return res.status(400).json({ message: "Your cart is empty" });
    }

    // 2. แปลงร่างข้อมูลจาก "ตะกร้า (ProductOnCart)" ให้กลายเป็น "บิลสั่งซื้อ (ProductOnOrder)"
    // สังเกตว่าใน Schema ของคุณ ตาราง ProductOnOrder บังคับให้เซฟ productTitle เอาไว้เป็นประวัติด้วย
    const orderItems = userCart.products.map((item) => ({
      productId: item.productId,
      count: item.count,
      price: item.price,
      productTitle: item.product.title // ดึงชื่อสินค้ามาเก็บแช่แข็งไว้
    }));

    // 3. สร้างใบสั่งซื้อ (Order)
    const order = await prisma.order.create({
      data: {
        userId,
        cartTotal: userCart.cartTotal,
        orderStatus: "PENDING", // สถานะเริ่มต้นคือ "รอชำระเงิน"
        products: { create: orderItems } // บันทึกลงตาราง ProductOnOrder
      }
    });

    // 4. เมื่อสั่งซื้อสำเร็จแล้ว ตะกร้าต้องว่างเปล่า! (สั่งลบ Cart ทิ้ง)
    await prisma.cart.delete({ where: { id: userCart.id } });

    // ส่ง Status 201 พร้อมข้อมูล Order กลับไป
    res.status(201).json({ message: "Order placed successfully", order });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server Error" });
  }
};