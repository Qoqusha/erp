import jwt from "jsonwebtoken";

// This secret is just for testing / development
const SECRET = process.env.JWT_SECRET || "mydevsecret";

// Verify token function
export function verifyToken(token: string) {
    try {
        const decoded = jwt.verify(token, SECRET);
        return decoded;
    } catch (e) {
        return null;
    }
}