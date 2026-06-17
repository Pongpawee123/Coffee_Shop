import prisma from "../../config/prisma.js"; // เช็ก path ให้ตรงกับโฟลเดอร์ของคุณด้วยนะครับ
import bcrypt from "bcrypt";
import jwt from 'jsonwebtoken';

export const login = async (req, res) => {
    try{
        const {email, password} = req.body;

        const user = await prisma.user.findUnique({
            where: {email}
        });

        if (!user) {
            return res.status(400).json({
                message: "Email or password Invalid"
            });
        }

        const match = await bcrypt.compare(
            password,
            user.password
        );

        if (!match) {
            return res.status(400).json({
                message: "Email or password Invalid"
            });
        }

        const token = jwt.sign(
            {
                id: user.id,
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1d"
            }
        );

        res.json({
            message: "Login Success",
            token,
            user
        });
    } catch(err){
        console.log(err);

        res.status(500).json({
            message: "Server Error"
        });
    }
};