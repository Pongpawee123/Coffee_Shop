import prisma from "../../config/prisma.js";

export const listUsers = async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: { id: true, email: true, name: true, role: true, enabled: true, createdAt: true,
        _count: { select: { orders: true } } },
      orderBy: { createdAt: "desc" }
    });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: "Server Error" });
  }
};

export const changeUserStatus = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { enabled } = req.body;
    const user = await prisma.user.update({
      where: { id },
      data: { enabled },
      select: { id: true, email: true, enabled: true }
    });
    res.json({ message: `User ${enabled ? "enabled" : "disabled"}`, user });
  } catch (err) {
    if (err.code === "P2025") return res.status(404).json({ message: "User not found" });
    res.status(500).json({ message: "Server Error" });
  }
};

export const changeUserRole = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { role } = req.body;
    if (!["ADMIN","USER"].includes(role)) return res.status(400).json({ message: "Invalid role" });

    const user = await prisma.user.update({
      where: { id },
      data: { role },
      select: { id: true, email: true, role: true }
    });
    res.json({ message: "Role updated", user });
  } catch (err) {
    res.status(500).json({ message: "Server Error" });
  }
};