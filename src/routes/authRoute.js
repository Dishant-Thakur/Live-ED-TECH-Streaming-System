const express = require("express");
const rateLimiter = require("express-rate-limit");
const router = express.Router();
const authController = require("../controllers/authController.js");

const {sendLoginOTP,verifyLoginOTP,} = require("../controllers/otpController.js");
const {validateUserLogin,validateOtpLogin,} = require("../middlewares/validateUserMiddleware.js");

const authorizeMiddleware = require("../middlewares/authorizeMiddleware.js");

// Normal login rate limiter
const loginLimiter = rateLimiter({
  windowMs: 3 * 60 * 1000,
  limit: 100,
  statusCode: 429,
  message: {
    status: false,
    message: "Too many login attempts. Please try again after 3 minutes.",
  },
});

const otpLimiter = rateLimiter({
  windowMs: 3 * 60 * 1000,
  limit: 5,
  statusCode: 429,
  message: {
    status: false,
    message: "Too many OTP attempts. Please try again after 3 minutes.",
  },
});

router.post("/auth/login", loginLimiter, validateUserLogin, authController);
router.get("/auth/me", authorizeMiddleware, (req, res) => {
  return res.status(200).json({
    status: true,
    user: req.session.user,
  });
});

router.post("/otp/send",loginLimiter, otpLimiter,validateOtpLogin,sendLoginOTP);
router.post("/otp/verify", otpLimiter, verifyLoginOTP);
module.exports = router;
