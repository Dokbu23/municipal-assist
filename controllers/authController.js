
import { User } from "../models/userModel.js";
import bcrypt from "bcrypt";

/**
 * GET /login  (renders page using layout/partials)
 */
export function getLogin(req, res) {
  return res.render("login", {
    layout: "layouts/main",
    pageTitle: "Barangay Poblacion — Login",
  });
}

/**
 * POST /login  (SweetAlert AJAX JSON response)
 */
export async function postLogin(req, res) {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.json({ status: "error", message: "Please enter username and password." });
    }

    const user = await User.findOne({ where: { username } });

    if (!user) {
      return res.json({ status: "error", message: "Account not found." });
    }

    // Account must be approved by barangay before login
    if (user.status !== "active") {
      return res.json({
        status: "error",
        message: "Your account is still pending verification by the Barangay.",
      });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.json({ status: "error", message: "Incorrect password." });
    }

    // Save session
    req.session.user = {
      id: user.id,
      role: user.role,
      name: `${user.firstName} ${user.lastName}`,
    };

    return res.json({ status: "success" });
  } catch (err) {
    console.error("Login error:", err);
    return res.json({
      status: "error",
      message: "Server error. Please try again.",
    });
  }
}

/**
 * GET /register
 */
export function getRegister(req, res) {
  return res.render("register", {
    layout: "layouts/main",
    pageTitle: "Barangay Poblacion — Register",
  });
}
// controllers/authController.js
export async function postForgot(req, res) {
  try {
    const { identifier } = req.body; // username or email
    if (!identifier) return res.json({ status: "error", message: "Please enter your username or email." });

    // TODO: lookup user by username OR email, generate token/OTP, save & send
    // For now, respond generically (don’t leak existence):
    return res.json({
      status: "success",
      message: "If the account exists, reset instructions have been sent.",
    });
  } catch (e) {
    console.error(e);
    return res.json({ status: "error", message: "Server error. Please try again." });
  }
}

/**
 * POST /register  (SweetAlert AJAX JSON response)
 */
export async function postRegister(req, res) {
  try {
    const {
      firstName,
      middleName,
      lastName,
      sex,
      dob,
      address,
      purok,
      civilStatus,
      contactNo,
      email,
      username,
      password,
      confirmPassword,
    } = req.body;

    if (!firstName || !lastName || !sex || !dob || !address || !purok || !civilStatus || !contactNo || !username || !password || !confirmPassword) {
      return res.json({ status: "error", message: "Please complete all required fields." });
    }

    if (password !== confirmPassword) {
      return res.json({ status: "error", message: "Passwords do not match." });
    }

    const existing = await User.findOne({ where: { username } });
    if (existing) {
      return res.json({ status: "error", message: "Username is already taken." });
    }

    const hash = await bcrypt.hash(password, 10);

    await User.create({
      username,
      password: hash,
      role: "resident",
      status: "pending", // must be approved
      firstName,
      middleName,
      lastName,
      sex,
      dob,
      address,
      purok,
      civilStatus,
      contactNo,
      email,
    });

    return res.json({
      status: "success",
      message: "Registration submitted. Please wait for verification.",
    });
  } catch (err) {
    console.error("Register error:", err);
    return res.json({ status: "error", message: "Server error. Please try again." });
  }
}
