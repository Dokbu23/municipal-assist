import express from "express";
import {
  getLogin,
  postLogin,
  getRegister,
  postRegister,
  postForgot
} from "../controllers/authController.js";

const router = express.Router();
router.get("/resident/dashboard", (req, res) => {
  res.render("resident/dashboard", {
    layout: "layouts/main",
    user: req.session.user,    // pass logged in user
    stats: {
      pending: 2,
      approved: 5,
      rejected: 1
    }
  });
});

router.get("/", getLogin);
router.post("/login", postLogin);

router.get("/register", getRegister);
router.post("/register", postRegister);


// routes/index.js
router.get("/forgot", (req, res) => {
  res.render("forgot", { layout: "layouts/main", pageTitle: "Barangay Poblacion — Forgot Password" });
});

router.post("/forgot", postForgot); // see controller below

export default router;
