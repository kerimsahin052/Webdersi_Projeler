import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "../models/user-model.js";

function errorResponse(res, status, message) {
  return res.status(status).json({
    error: { message }
  });
}

function normalizeEmail(email) {
  return typeof email === "string" ? email.trim().toLowerCase() : "";
}

function publicUser(user) {
  return {
    _id: user._id,
    name: user.name,
    email: user.email
  };
}

export async function register(req, res, next) {
  try {
    const { name, email, password } = req.body ?? {};

    if (!name || !email || !password) {
      return errorResponse(res, 400, "name, email and password are required");
    }

    if (typeof password !== "string" || password.length < 6) {
      return errorResponse(res, 400, "Password must be at least 6 characters");
    }

    const normalizedEmail = normalizeEmail(email);
    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return errorResponse(res, 409, "Email already in use");
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email: normalizedEmail,
      passwordHash
    });

    res.status(201).json(publicUser(user));
  } catch (err) {
    if (err?.code === 11000) {
      return errorResponse(res, 409, "Email already in use");
    }

    if (err?.name === "ValidationError" || err?.name === "CastError") {
      return errorResponse(res, 400, err.message);
    }

    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body ?? {};

    if (!email || !password) {
      return errorResponse(res, 400, "email and password are required");
    }

    const normalizedEmail = normalizeEmail(email);
    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return errorResponse(res, 401, "Invalid email or password");
    }

    const passwordMatches = await bcrypt.compare(password, user.passwordHash);
    if (!passwordMatches) {
      return errorResponse(res, 401, "Invalid email or password");
    }

    const token = jwt.sign(
      { sub: user._id.toString() },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );

    res.json({ token, user: publicUser(user) });
  } catch (err) {
    next(err);
  }
}

export async function me(req, res, next) {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return errorResponse(res, 401, "Unauthorized");
    }

    res.json(publicUser(user));
  } catch (err) {
    next(err);
  }
}
