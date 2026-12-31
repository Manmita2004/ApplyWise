import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { validateLogin, validateRegistration } from "../validators/authValidators.js";

function setAuthCookie(res, user) {
  const token = jwt.sign({ sub: user.id }, process.env.SESSION_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });

  res.cookie("access_token", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email };
}

export async function register(req, res, next) {
  try {
    const { cleanName, cleanEmail, errors } = validateRegistration(req.body ?? {});
    if (Object.keys(errors).length) {
      return res.status(400).json({ error: "Invalid registration details.", details: errors });
    }

    const existingUser = await User.findOne({ email: cleanEmail });
    if (existingUser) {
      return res.status(409).json({
        error: "An account already exists with that email.",
        details: { email: "Use another email address." },
      });
    }

    const passwordHash = await bcrypt.hash(req.body.password, 12);
    const user = await User.create({
      name: cleanName,
      email: cleanEmail,
      passwordHash,
    });

    setAuthCookie(res, user);
    res.status(201).json({ user: publicUser(user) });
  } catch (error) {
    if (error.code === 11000) {
      error.status = 409;
      error.message = "An account already exists with that email.";
    }
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const { cleanEmail, errors } = validateLogin(req.body ?? {});
    if (Object.keys(errors).length) {
      return res.status(400).json({ error: "Invalid login details.", details: errors });
    }

    const user = await User.findOne({ email: cleanEmail }).select("+passwordHash");
    const passwordMatches = user
      ? await user.comparePassword(req.body.password)
      : false;

    if (!passwordMatches) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    setAuthCookie(res, user);
    res.json({ user: publicUser(user) });
  } catch (error) {
    next(error);
  }
}

export function logout(req, res) {
  res.clearCookie("access_token", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
  res.status(204).send();
}

export function me(req, res) {
  res.json({ user: publicUser(req.user) });
}
