import prisma from "../../config/prisma.js";

export const createCategory = async (req, res) => {
    try {
        const { name } = req.body;
        if (!name?.trim())
            return res.status(400).json({
                message: "Category name is required"
            });

        const category = await prisma.category.create({
            data: { name: name.trim() }
        });
        res.status(201).json({
            message: "Category created", category
        });
    } catch (err) {

        if (err.code === "P2002")
            return res.status(400).json({
                message: "Category already exists"
            });
        res.status(500).json({
            message: "Server Error"
        });
    }
};

export const listCategories = async (req, res) => {
    try {
        const categories = await prisma.category.findMany({
            orderBy: { createdAt: "desc" },
            include: { _count: { select: { products: true } } }
        });

        res.json(categories);
    } catch (err) {
        res.status(500).json({
            message: "Server Error"
        });
    }
};

export const updateCategory = async (req, res) => {
    try {
        const { name } = req.body;
        const id = parseInt(req.params.id);

        if (isNaN(id)) {
            return res.status(400).json({
                message: "Invalid category id"
            });
        }

        if (!name?.trim())
            return res.status(400).json({
                message: "Category name is required"
            });

        const category = await prisma.category.update({
            where: { id },
            data: { name: name.trim() }
        });

        res.json({
            message: "Category updated", category
        });
    } catch (err) {
        if (err.code === "P2025")
            return res.status(404).json({
                message: "Category not found"
            });
        if (err.code === "P2002")
            return res.status(400).json({
                message: "Category already exists"
            });
        res.status(500).json({
            message: "Server Error"
        });
    }
};

export const deleteCategory = async (req,res)=>{
    try{

        const id = parseInt(req.params.id);

        if(isNaN(id)){
            return res.status(400).json({
                message:"Invalid category id"
            });
        }

        const productCount = await prisma.product.count({
            where:{
                categoryId:id
            }
        });

        if(productCount>0){
            return res.status(400).json({
                message:"Cannot delete category with existing products"
            });
        }

        await prisma.category.delete({
            where:{id}
        });

        res.json({
            message:"Category deleted"
        });

    }catch(err){

        if(err.code==="P2025"){
            return res.status(404).json({
                message:"Category not found"
            });
        }

        console.error(err);

        res.status(500).json({
            message:"Server Error"
        });
    }
}