import prisma from "../../config/prisma.js";

export const getProfile = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { id: true, email: true, name: true, role: true, picture: true, addresses: true }
    });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: "Server Error" });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const { name, picture } = req.body;
    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: { ...(name && { name }), ...(picture && { picture }) },
      select: { id: true, email: true, name: true, picture: true }
    });
    res.json({ message: "Profile updated", user });
  } catch (err) {
    res.status(500).json({ message: "Server Error" });
  }
};

export const addAddress = async (req, res) => {
  try {
    const { fullName, phone, addressLine, district, province, postalCode } = req.body;
    const address = await prisma.address.create({
      data: { fullName, phone, addressLine, district, province, postalCode, userId: req.user.id }
    });
    res.status(201).json({ message: "Address added", address });
  } catch (err) {
    res.status(500).json({ message: "Server Error" });
  }
};