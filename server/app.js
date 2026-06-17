import express from "express";
import cors from "cors";
import morgan from "morgan";
import authRoutes from "./routes/authRoutes.js";
import adminRoutes from "./routes/admin.js";
import productRoutes from "./routes/productRoutes.js";
import userRoutes from "./routes/userRoutes.js";


const app = express();

app.use(cors());
app.use(morgan("dev"));
app.use(express.json({ limit: "10mb" }));

app.get("/", (_, res) => res.json({ message: "Coffee Shop API ☕ is running" }));

app.use("/api", authRoutes);
app.use("/api", adminRoutes);
app.use("/api", productRoutes);
app.use("/api", userRoutes);

app.use((err, req, res, next) => {

    console.error(err);

    res.status(err.status || 500).json({
        message: err.message || "Unexpected error",

        ...(process.env.NODE_ENV === "development" && {
            stack: err.stack
        })
    });

});

export default app;