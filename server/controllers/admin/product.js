import prisma from "../../config/prisma.js";
import slugify from "slugify";

async function generateSlug(title) {
    const baseSlug = slugify(title, {
        lower: true,
        strict: true,
    });

    let slug = baseSlug;

    let exists = await prisma.product.findUnique({
        where: { slug },
    });

    let i = 1;

    while (exists) {
        slug = `${baseSlug}-${i++}`;

        exists = await prisma.product.findUnique({
            where: { slug },
        });
    }

    return slug;
}

// CREATE PRODUCT
export const createProduct = async (req, res) => {
    try {
        const {
            title,
            description,
            price,
            quantity,
            categoryId,
            variants,
            images,
        } = req.body;

        if (
            !title ||
            !description ||
            price === undefined ||
            quantity === undefined
        ) {
            return res.status(400).json({
                message:
                    "title, description, price, quantity are required",
            });
        }

        if (parseFloat(price) <= 0) {
            return res.status(400).json({
                message: "Price must be greater than 0",
            });
        }

        if (parseInt(quantity) < 0) {
            return res.status(400).json({
                message: "Quantity must be greater than or equal to 0",
            });
        }

        const slug = await generateSlug(title);

        const product = await prisma.product.create({
            data: {
                title,
                slug,
                description,
                price: parseFloat(price),
                quantity: parseInt(quantity),

                categoryId: categoryId
                    ? parseInt(categoryId)
                    : null,

                variants:
                    variants?.length > 0
                        ? {
                              create: variants,
                          }
                        : undefined,

                images:
                    images?.length > 0
                        ? {
                              create: images,
                          }
                        : undefined,
            },

            include: {
                category: true,
                variants: true,
                images: true,
            },
        });

        return res.status(201).json({
            message: "Product created",
            product,
        });
    } catch (err) {
        console.error(err);

        return res.status(500).json({
            message: "Server Error",
        });
    }
};

// LIST PRODUCTS
export const listProducts = async (req, res) => {
    try {
        const { count, published } = req.query;

        const products = await prisma.product.findMany({
            where: {
                isDeleted: false,

                ...(published !== undefined
                    ? {
                          isPublished:
                              published === "true",
                      }
                    : {}),
            },

            take: count
                ? parseInt(count)
                : undefined,

            orderBy: {
                createdAt: "desc",
            },

            include: {
                category: true,
                images: true,
                variants: true,

                _count: {
                    select: {
                        orderItems: true,
                    },
                },
            },
        });

        return res.json(products);
    } catch (err) {
        console.error(err);

        return res.status(500).json({
            message: "Server Error",
        });
    }
};

// READ PRODUCT
export const readProduct = async (req, res) => {
    try {
        const { slug } = req.params;

        const product =
            await prisma.product.findFirst({
                where: {
                    slug,
                    isDeleted: false,
                },

                include: {
                    category: true,
                    images: true,
                    variants: true,
                },
            });

        if (!product) {
            return res.status(404).json({
                message: "Product not found",
            });
        }

        return res.json(product);
    } catch (err) {
        console.error(err);

        return res.status(500).json({
            message: "Server Error",
        });
    }
};

// UPDATE PRODUCT
export const updateProduct = async (req, res) => {
    try {
        const id = parseInt(req.params.id);

        const {
            title,
            description,
            price,
            quantity,
            categoryId,
            isPublished,
        } = req.body;

        const data = {
            ...(title && {
                title,
                slug: await generateSlug(title),
            }),

            ...(description && {
                description,
            }),

            ...(price !== undefined && {
                price: parseFloat(price),
            }),

            ...(quantity !== undefined && {
                quantity: parseInt(quantity),
            }),

            ...(categoryId !== undefined && {
                categoryId: categoryId
                    ? parseInt(categoryId)
                    : null,
            }),

            ...(isPublished !== undefined && {
                isPublished,
            }),
        };

        const product =
            await prisma.product.update({
                where: { id },

                data,

                include: {
                    category: true,
                    images: true,
                    variants: true,
                },
            });

        return res.json({
            message: "Product updated",
            product,
        });
    } catch (err) {
        console.error(err);

        if (err?.code === "P2025") {
            return res.status(404).json({
                message: "Product not found",
            });
        }

        return res.status(500).json({
            message: "Server Error",
        });
    }
};

// SOFT DELETE PRODUCT
export const deleteProduct = async (req, res) => {
    try {
        await prisma.product.update({
            where: {
                id: parseInt(req.params.id),
            },

            data: {
                isDeleted: true,
                isPublished: false,
            },
        });

        return res.json({
            message: "Product deleted",
        });
    } catch (err) {
        console.error(err);

        if (err?.code === "P2025") {
            return res.status(404).json({
                message: "Product not found",
            });
        }

        return res.status(500).json({
            message: "Server Error",
        });
    }
};