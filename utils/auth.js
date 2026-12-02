import jwt from "jsonwebtoken";

// Set the token expiration time
const expiration = "2h";

// Generate a signed JSON Web Token
export const signToken = ({ username, email, _id }) => {
    const payload = { username, email, _id };

    return jwt.sign(
        { data: payload },
        process.env.JWT_SECRET,
        { expiresIn: expiration, algorithm: "HS256" }
    );
};

// Middleware to protect authenticated routes
export const authMiddleware = (req, res, next) => {
    const authHeader = req.headers.authorization;

    // Check for a Bearer token
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            message: "You must be logged in to do that."
        });
    }

    const token = authHeader.split(" ")[1];

    try {
        // Verify the token
        const { data } = jwt.verify(
            token,
            process.env.JWT_SECRET,
            { algorithms: ["HS256"] }
        );

        if (!data?._id) {
            return res.status(401).json({
                message: "Invalid token."
            });
        }

        // Attach the authenticated user to the request
        req.user = data;

        next();
    } catch (error) {
        console.log("JWT Verification Error:", error.message);

        return res.status(401).json({
            message: "Invalid or expired token."
        });
    }
};
