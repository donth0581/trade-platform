const express = require("express");
const router = express.Router();
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const sendEmail = require("../utils/sendEmail");
const path = require("path");
const multer = require("multer");
const fs = require("fs");

/*
-----------------------------------
REGISTER REQUEST
POST /api/auth/register-request
-----------------------------------
*/
router.post("/register-request", async (req, res) => {
  try {
    const { companyName, email, password, country, role, phoneNumber } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      if (existingUser.isEmailVerified) {
        return res.status(400).json({ message: "User already exists" });
      }
      // If user exists but email is not verified, we'll just update their OTP and resend
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 mins

    const hashedPassword = await bcrypt.hash(password, 10);

    let user;
    if (existingUser) {
      existingUser.companyName = companyName;
      existingUser.password = hashedPassword;
      existingUser.country = country;
      existingUser.role = role;
      existingUser.phoneNumber = phoneNumber;
      existingUser.otpVerification = {
        code: otp,
        expiresAt: otpExpires
      };
      user = existingUser;
    } else {
      user = new User({
        companyName,
        email,
        password: hashedPassword,
        country,
        role,
        phoneNumber,
        isEmailVerified: false,
        otpVerification: {
          code: otp,
          expiresAt: otpExpires
        }
      });
    }

    await user.save();

    // SEND ACTUAL EMAIL
    const emailMessage = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;">
        <h2 style="color: #2563eb; text-align: center;">Welcome to Trade Global!</h2>
        <p>Thank you for registering. To complete your registration, please use the following One-Time Password (OTP):</p>
        <div style="background-color: #f3f4f6; padding: 20px; text-align: center; font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #1f2937; margin: 20px 0; border-radius: 5px;">
          ${otp}
        </div>
        <p>This OTP will expire in 10 minutes. If you did not request this, please ignore this email.</p>
        <hr style="border: 0; border-top: 1px solid #e0e0e0; margin: 20px 0;">
        <p style="font-size: 12px; color: #6b7280; text-align: center;">
          &copy; ${new Date().getFullYear()} Trade Global. All rights reserved.
        </p>
      </div>
    `;

    try {
      await sendEmail({
        email: user.email,
        subject: "Verify Your Email - Trade Global",
        message: emailMessage,
      });
      res.json({ message: "OTP sent to email" });
    } catch (err) {
      console.error("Email sending failed:", err);
      // Even if email fails, we've saved the user. 
      // In a real app, you might want to handle this differently (e.g., delete user or allow resend)
      res.status(500).json({ message: "Error sending OTP email" });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/*
-----------------------------------
VERIFY OTP
POST /api/auth/verify-otp
-----------------------------------
*/
router.post("/verify-otp", async (req, res) => {
  try {
    const { email, otp } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    if (user.isEmailVerified) {
      return res.status(400).json({ message: "Email already verified" });
    }

    if (user.otpVerification.code !== otp || user.otpVerification.expiresAt < new Date()) {
      return res.status(400).json({ message: "Invalid or expired OTP" });
    }

    user.isEmailVerified = true;
    user.otpVerification = undefined;
    await user.save();

    res.json({ message: "Email verified successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/*
-----------------------------------
REGISTER USER (LEGACY / DIRECT)
POST /api/auth/register
-----------------------------------
*/
router.post("/register", async (req, res) => {
  try {

    const { companyName, email, password, country, role, phoneNumber } = req.body;

    // check if user exists
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    // hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // create user
    const user = new User({
      companyName,
      email,
      password: hashedPassword,
      country,
      role,
      phoneNumber,
      isEmailVerified: true, // Legacy register marks as verified
      verificationStatus: "not_submitted"
    });

    await user.save();

    res.json({
      message: "User registered successfully"
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/*
-----------------------------------
LOGIN USER
POST /api/auth/login
-----------------------------------
*/
router.post("/login", async (req, res) => {
  try {

    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({ message: "Invalid password" });
    }

    const token = jwt.sign(
      {
        id: user._id,
        role: user.role,
        isEmailVerified: user.isEmailVerified,
        verificationStatus: user.verificationStatus
      },
      "supersecretkey",
      { expiresIn: "7d" }
    );

    res.json({
      message: "Login successful",
      token: token,
      user: {
        id: user._id,
        companyName: user.companyName,
        role: user.role,
        isEmailVerified: user.isEmailVerified,
        verificationStatus: user.verificationStatus
      }
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/*
-----------------------------------
GET USER DIRECTORY
GET /api/auth/directory/:role
-----------------------------------
*/
router.get("/directory/:role", async (req, res) => {
  try {
    const { role } = req.params;
    const users = await User.find({ role }).select("-password");
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

const authMiddleware = require("../middleware/authMiddleware");

/*
-----------------------------------
GET CURRENT USER PROFILE
GET /api/auth/profile
-----------------------------------
*/
router.get("/profile", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/*
-----------------------------------
GET ALL USERS
GET /api/auth/users
-----------------------------------
*/
router.get("/users", authMiddleware, async (req, res) => {
  try {
    console.log(`[AUTH] GET /api/auth/users - Request by: ${req.user.id} (${req.user.role})`);
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Admin access required" });
    }
    const users = await User.find().select("-password");
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/*
-----------------------------------
DELETE USER (Admin Only)
DELETE /api/auth/users/:id
-----------------------------------
*/
router.delete("/users/:id", authMiddleware, async (req, res) => {
  try {
    console.log(`[AUTH] DELETE /api/auth/users/${req.params.id} - Request by: ${req.user.id} (${req.user.role})`);
    if (req.user.role !== "admin") {
      console.log(`[AUTH] DELETE FAILED: User ${req.user.id} is not an admin`);
      return res.status(403).json({ message: "Admin access required" });
    }
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json({ message: "User deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// --- FORGOT PASSWORD ROUTES ---

/*
-----------------------------------
FORGOT PASSWORD - REQUEST OTP
POST /api/auth/forgot-password
-----------------------------------
*/
router.post("/forgot-password", async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      // For security, don't reveal if user exists or not
      return res.json({ message: "If an account exists with this email, an OTP has been sent." });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 mins

    user.resetPasswordOtp = {
      code: otp,
      expiresAt: otpExpires
    };
    user.isResetVerified = false; // Reset verification status
    await user.save();

    const emailMessage = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;">
        <h2 style="color: #2563eb; text-align: center;">Password Reset Request</h2>
        <p>You requested to reset your password. Please use the following One-Time Password (OTP) to proceed:</p>
        <div style="background-color: #f3f4f6; padding: 20px; text-align: center; font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #1f2937; margin: 20px 0; border-radius: 5px;">
          ${otp}
        </div>
        <p>This OTP will expire in 10 minutes. If you did not request this, please ignore this email and your password will remain unchanged.</p>
        <hr style="border: 0; border-top: 1px solid #e0e0e0; margin: 20px 0;">
        <p style="font-size: 12px; color: #6b7280; text-align: center;">
          &copy; ${new Date().getFullYear()} Trade Global. All rights reserved.
        </p>
      </div>
    `;

    try {
      await sendEmail({
        email: user.email,
        subject: "Password Reset OTP - Trade Global",
        message: emailMessage,
      });
      res.json({ message: "If an account exists with this email, an OTP has been sent." });
    } catch (err) {
      console.error("Reset email failed:", err);
      res.status(500).json({ message: "Error sending reset OTP" });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/*
-----------------------------------
VERIFY RESET OTP
POST /api/auth/verify-reset-otp
-----------------------------------
*/
router.post("/verify-reset-otp", async (req, res) => {
  try {
    const { email, otp } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    if (!user.resetPasswordOtp || user.resetPasswordOtp.code !== otp || user.resetPasswordOtp.expiresAt < new Date()) {
      return res.status(400).json({ message: "Invalid or expired OTP" });
    }

    user.isResetVerified = true;
    await user.save();

    res.json({ message: "OTP verified. You can now reset your password." });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/*
-----------------------------------
RESET PASSWORD
POST /api/auth/reset-password
-----------------------------------
*/
router.post("/reset-password", async (req, res) => {
  try {
    const { email, newPassword } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    if (!user.isResetVerified) {
      return res.status(400).json({ message: "OTP verification required" });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    user.resetPasswordOtp = undefined;
    user.isResetVerified = false;
    await user.save();

    res.json({ message: "Password reset successfully. You can now login with your new password." });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// --- PROFILE PHOTO UPLOAD ---

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = "uploads/profiles";
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, req.user.id + "-" + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const filetypes = /jpeg|jpg|png|webp/;
    const mimetype = filetypes.test(file.mimetype);
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    if (mimetype && extname) {
      return cb(null, true);
    }
    cb(new Error("Only images (jpeg, jpg, png, webp) are allowed"));
  }
});

router.patch("/profile/photo", authMiddleware, upload.single("photo"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const photoUrl = `/uploads/profiles/${req.file.filename}`;
    
    // Find user and update photo
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Optional: Delete old photo if it exists
    if (user.profilePhoto) {
      const oldPath = path.join(__dirname, "..", user.profilePhoto);
      if (fs.existsSync(oldPath)) {
        fs.unlinkSync(oldPath);
      }
    }

    user.profilePhoto = photoUrl;
    await user.save();

    res.json({ 
      message: "Profile photo updated successfully",
      profilePhoto: photoUrl
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;