import jwt from "jsonwebtoken";
import User from "../models/User.js";

export async function requireAuth(req, res, next) {
  try {
    const token = req.cookies?.access_token;

    if (!token) {
      const error = new Error("Authentication required.");
      error.status = 401;
      throw error;
    }

    const payload = jwt.verify(token, process.env.SESSION_SECRET);
    const user = await User.findById(payload.sub);

    if (!user) {
      const error = new Error("Authentication required.");
      error.status = 401;
      throw error;
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
      error.status = 401;
      error.message = "Authentication required.";
    }
    next(error);
  }
}
