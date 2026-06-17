import jwt from "jsonwebtoken";
export const authcheck = (req, res, next) => {
    try {
        console.log(req.headers);

        const headerToken = req.headers.authorization;

        if (!headerToken) {
            return res.status(401).json({
                message: "No Token"
            });
        }

        const token = headerToken.split(" ")[1];

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.user = decoded;

        next();
    } catch (err) {
        console.log(err);

        res.status(401).json({
            message: "Token Invalid"
        });
    }
};