import prisma from "../../config/prisma.js";
import bcrypt from 'bcrypt';

export const register = async (req, res) => {
    try{
        const {email, password, name} = req.body;
        const userExists = await prisma.user.findUnique({
            where: {email}
        });

        if (userExists){
            return res.status(400).json({
                message: "Email already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await prisma.user.create({
            data: {
                email,
                password: hashedPassword,
                name
            }
        });

        res.status(201).json({
            message: "Register Success",
            user
        });
    }catch(err){
        console.log(err);

        res.status(500).json({
            message: "Server Error"
        });
    }
};