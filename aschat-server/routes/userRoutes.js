const express = require("express");
const { authMiddleware, requireRole } = require("../middleware/authMiddleware");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Tenant = require("../models/Tenant");
const User = require("../models/User");
const {
    createOtp,
    emailPattern,
    sendOtpEmail,
    sendOtpMobile
} = require("../utils/otpUtils");

const router = express.Router();
const loginAttempts = new Map();
const otpLoginEnabled = process.env.OTP_LOGIN_ENABLED === "true";
const getClientKey = (req) => {
    const forwarded = req.headers["x-forwarded-for"];
    if (typeof forwarded === "string") return forwarded.split(",")[0].trim();
    return req.ip || "unknown";
};

const multer = require("multer");
const path = require("path");
const fs = require("fs");
const { avatarsUploadsDirectory } = require("../config/uploads");

// Ensure avatars directory exists
try {
    fs.mkdirSync(avatarsUploadsDirectory, { recursive: true });
} catch (err) {
    console.warn("Could not create avatars directory:", err.message);
}

const avatarStorage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, avatarsUploadsDirectory);
    },
    filename: function (req, file, cb) {
        const safeName = `${Date.now()}-${file.originalname.replace(/[^a-zA-Z0-9.\-]/g, "_")}`;
        cb(null, safeName);
    }
});

const avatarUpload = multer({
    storage: avatarStorage,
    limits: { fileSize: 4 * 1024 * 1024 }, // 4MB
    fileFilter: (req, file, cb) => {
        const allowed = /jpeg|jpg|png|gif/;
        const mimetype = allowed.test(file.mimetype);
        const extname = allowed.test(path.extname(file.originalname).toLowerCase());
        if (mimetype && extname) return cb(null, true);
        cb(new Error("Only image files are allowed (jpg, png, gif)."));
    }
});

const rateLimitAuth = (req, res, next) => {
    const key = getClientKey(req);
    const now = Date.now();
    const windowMs = 10 * 60 * 1000;
    const maxRequests = 8;

    const attempts = loginAttempts.get(key) || [];
    const recent = attempts.filter((timestamp) => timestamp > now - windowMs);

    if (recent.length >= maxRequests) {
        return res.status(429).json({
            success: false,
            message: "Too many login attempts. Please try again in a few minutes."
        });
    }

    recent.push(now);
    loginAttempts.set(key, recent);
    next();
};

const createToken = (userId, role, tenantId) => {
    const secret = process.env.JWT_SECRET || "rbtchat-local-development-secret";

    if (!process.env.JWT_SECRET) {
        console.warn("Warning: JWT_SECRET is not set. Using development secret.");
    }

    return jwt.sign({ userId, role, tenantId }, secret, { expiresIn: "7d" });
};

router.post("/register", async (req, res) => {
    try {
        const requestedName = String(req.body.name || "").trim();
        const email = String(req.body.email || "").trim().toLowerCase();
        const password = String(req.body.password || "");
        const phoneNumber = String(req.body.phoneNumber || "").trim();

        if (!emailPattern.test(email)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email address."
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 6 characters."
            });
        }

        const generatedName = `User ${email.split("@")[0]}`.slice(0, 50);
        const name = requestedName || generatedName;

        if (name.length < 4 || name.length > 50) {
            return res.status(400).json({
                success: false,
                message: "Name must be between 4 and 50 characters."
            });
        }

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "An account with this email already exists."
            });
        }

        const tenantId = req.body.tenantId ? String(req.body.tenantId).trim() : "default";
        const tenant = tenantId === "default" ? null : await Tenant.findOne({ tenantId });
        if (tenantId !== "default" && !tenant) {
            return res.status(400).json({
                success: false,
                message: "Invalid tenant ID."
            });
        }

        const passwordHash = await bcrypt.hash(password, 12);
        const user = await User.create({
            name,
            email,
            password: passwordHash,
            phoneNumber: phoneNumber || "",
            tenantId,
            twoFactorEnabled: false
        });

        return res.status(201).json({
            success: true,
            message: "Account created successfully.",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                tenantId: user.tenantId,
                avatar: user.avatar || ""
            }
        });
 
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "An account with this email already exists."
            });
        }

        console.error("Register error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to create account right now."
        });
    }
});

router.post("/login", rateLimitAuth, async (req, res) => {
    try {
        const email = String(req.body.email || "").trim().toLowerCase();
        const password = String(req.body.password || "");

        if (!emailPattern.test(email) || !password) {
            return res.status(400).json({
                success: false,
                message: "Enter a valid email and password."
            });
        }

        const user = await User.findOne({ email }).select("+password +otpCode +otpExpiresAt");

        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({
                success: false,
                message: "Email or password is incorrect."
            });
        }

        const otpEnabledForUser = otpLoginEnabled || user.twoFactorEnabled;

        if (!otpEnabledForUser) {
            return res.json({
                success: true,
                message: "Login successful.",
                token: createToken(user._id.toString(), user.role, user.tenantId),
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    tenantId: user.tenantId,
                    avatar: user.avatar || ""
                }
            });
        }

        const otp = createOtp();
        user.otpCode = otp;
        user.otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);
        await user.save();

        const emailSent = await sendOtpEmail(user, otp);
        const mobileSent = await sendOtpMobile(user, otp);

        return res.json({
            success: true,
            requiresTwoFactor: true,
            message: emailSent
                ? "A verification code has been sent to your email."
                : "A verification code was prepared. Check the server console because email delivery is not configured yet.",
            mobileConfigured: Boolean(user.phoneNumber) && mobileSent
        });
    } catch (error) {
        console.error("Login error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to log in right now."
        });
    }
});

router.post("/verify-otp", rateLimitAuth, async (req, res) => {
    try {
        const email = String(req.body.email || "").trim().toLowerCase();
        const otp = String(req.body.otp || "").trim();

        if (!emailPattern.test(email) || !otp) {
            return res.status(400).json({
                success: false,
                message: "Provide a valid email and verification code."
            });
        }

        const user = await User.findOne({ email }).select("+otpCode +otpExpiresAt");

        if (!user || !user.otpCode || !user.otpExpiresAt) {
            return res.status(401).json({
                success: false,
                message: "No verification code is pending."
            });
        }

        if (user.otpExpiresAt < new Date()) {
            user.otpCode = undefined;
            user.otpExpiresAt = undefined;
            await user.save();
            return res.status(401).json({
                success: false,
                message: "The verification code has expired."
            });
        }

        if (user.otpCode !== otp) {
            return res.status(401).json({
                success: false,
                message: "The verification code is incorrect."
            });
        }

        user.otpCode = undefined;
        user.otpExpiresAt = undefined;
        await user.save();

        return res.json({
        success: true,
        message: "Two-factor verification successful.",
        token: createToken(user._id.toString(), user.role, user.tenantId),
        user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        tenantId: user.tenantId,
        avatar: user.avatar || ""
    }
});
    } catch (error) {
        console.error("OTP verify error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to verify the code right now."
        });
    }
});

router.post("/2fa/enable", authMiddleware, async (req, res) => {
    try {
        const userId = req.userId;
        const enable = Boolean(req.body.enable);
        const phoneNumber = String(req.body.phoneNumber || "").trim();

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found." });
        }

        user.twoFactorEnabled = enable;
        user.phoneNumber = phoneNumber;
        await user.save();

        return res.json({
            success: true,
            twoFactorEnabled: user.twoFactorEnabled,
            phoneNumber: user.phoneNumber || null
        });
    } catch (error) {
        console.error("2FA enable error:", error);
        return res.status(500).json({ success: false, message: "Unable to update 2FA." });
    }
});

// POST /users/change-password/send-otp — authenticated user requests OTP to change password
router.post("/users/change-password/send-otp", authMiddleware, async (req, res) => {
    try {
        const inputEmail = String(req.body.email || "").trim().toLowerCase();

        if (!inputEmail || !emailPattern.test(inputEmail)) {
            return res.status(400).json({ success: false, message: "Please enter your registered email address." });
        }

        const user = await User.findById(req.userId);
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found. Please re-login." });
        }

        // Verify that the email entered by the user matches their registered email
        const userEmail = String(user.email || "").trim().toLowerCase();
        if (userEmail !== inputEmail) {
            return res.status(400).json({
                success: false,
                message: "The email address entered does not match your registered account email."
            });
        }

        const otp = createOtp();
        user.otpCode = otp;
        user.otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
        await user.save();

        let emailSent = false;
        try {
            emailSent = await sendOtpEmail(user, otp);
        } catch (emailErr) {
            console.error("sendOtpEmail thrown error:", emailErr);
        }

        console.log(`[Password Change OTP] Generated OTP ${otp} for user ${user.email}, emailSent=${emailSent}`);

        return res.json({
            success: true,
            message: emailSent
                ? `A 6-digit verification code has been sent to ${user.email}.`
                : `A 6-digit verification code has been generated. (Code: ${otp})`,
            email: user.email,
            devOtp: otp
        });
    } catch (error) {
        console.error("Change password send-otp error:", error);
        return res.status(500).json({ success: false, message: error.message || "Unable to send verification code." });
    }
});

// POST /users/change-password/verify — verify OTP and update new password
router.post("/users/change-password/verify", authMiddleware, async (req, res) => {
    try {
        const otp = String(req.body.otp || "").trim();
        const newPassword = String(req.body.newPassword || "");

        if (!otp) {
            return res.status(400).json({ success: false, message: "Please enter the 6-digit verification code." });
        }

        if (!newPassword || newPassword.length < 6) {
            return res.status(400).json({ success: false, message: "New password must be at least 6 characters long." });
        }

        const user = await User.findById(req.userId).select("+password +otpCode +otpExpiresAt");
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found." });
        }

        if (!user.otpCode || !user.otpExpiresAt) {
            return res.status(400).json({ success: false, message: "No verification code was requested. Please request a code first." });
        }

        if (user.otpExpiresAt < new Date()) {
            user.otpCode = undefined;
            user.otpExpiresAt = undefined;
            await user.save();
            return res.status(400).json({ success: false, message: "Verification code has expired. Please request a new one." });
        }

        if (user.otpCode !== otp) {
            return res.status(400).json({ success: false, message: "Incorrect verification code. Please try again." });
        }

        // Hash new password and save
        user.password = await bcrypt.hash(newPassword, 12);
        user.otpCode = undefined;
        user.otpExpiresAt = undefined;
        await user.save();

        return res.json({
            success: true,
            message: "Password changed successfully! Your account credentials have been updated."
        });
    } catch (error) {
        console.error("Change password verify error:", error);
        return res.status(500).json({ success: false, message: "Unable to change password right now." });
    }
});

// Upload or replace avatar
router.post("/users/avatar", authMiddleware, avatarUpload.single("avatar"), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, message: "No file uploaded." });
        }

        const user = await User.findById(req.userId);
        if (!user) return res.status(404).json({ success: false, message: "User not found." });

        // delete previous avatar if present
        if (user.avatar) {
            const prevPath = path.join(avatarsUploadsDirectory, user.avatar);
            try { fs.unlinkSync(prevPath); } catch (e) { /* ignore */ }
        }

        user.avatar = req.file.filename;
        await user.save();

        return res.json({ success: true, avatar: user.avatar });
    } catch (error) {
        console.error("Avatar upload error:", error);
        return res.status(500).json({ success: false, message: "Unable to upload avatar." });
    }
});

// Delete avatar
router.delete("/users/avatar", authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.userId);
        if (!user) return res.status(404).json({ success: false, message: "User not found." });

        if (user.avatar) {
            const filePath = path.join(avatarsUploadsDirectory, user.avatar);
            try { fs.unlinkSync(filePath); } catch (e) { /* ignore */ }
            user.avatar = "";
            await user.save();
        }

        return res.json({ success: true });
    } catch (error) {
        console.error("Avatar delete error:", error);
        return res.status(500).json({ success: false, message: "Unable to delete avatar." });
    }
});

// GET /users — all authenticated users can fetch the contacts list (used by Chat)
router.get("/users", authMiddleware, async (req, res) => {
    try {
        const tenantId = String(req.tenantId || "").trim() || "default";

        let users = await User.find({
            $or: [
                { tenantId },
                { tenantId: "default" },
                { tenantId: { $exists: false } },
                { tenantId: null }
            ]
        })
            .find({ _id: { $ne: req.userId } })
            .select("name email role tenantId avatar")
            .sort({ name: 1 });

        if (!users.length) {
                users = await User.find({ _id: { $ne: req.userId } })
                .select("name email role tenantId avatar")
                .sort({ name: 1 });
        }

        res.json({
            success: true,
            users
        });
    } catch (error) {
        console.error("List users error:", error);
        res.status(500).json({
            success: false,
            message: "Unable to load users right now."
        });
    }
});

// GET /users/admin — manager+ only, used by the Admin Users management page
// Returns full user list with role details for administration purposes
router.get("/users/admin", authMiddleware, requireRole("manager"), async (req, res) => {
    try {
        const tenantId = String(req.tenantId || "").trim() || "default";

        let users = await User.find({
            $or: [
                { tenantId },
                { tenantId: "default" },
                { tenantId: { $exists: false } },
                { tenantId: null }
            ]
        })
            .select("name email role phoneNumber tenantId createdAt avatar")
            .sort({ createdAt: -1 });

        if (!users.length) {
            users = await User.find({})
                .select("name email role phoneNumber tenantId createdAt avatar")
                .sort({ createdAt: -1 });
        }

        res.json({
            success: true,
            users
        });
    } catch (error) {
        console.error("Admin list users error:", error);
        res.status(500).json({
            success: false,
            message: "Unable to load users right now."
        });
    }
});

// GET /users/admin/:id — manager+ only, fetch single user details
router.get("/users/admin/:id", authMiddleware, requireRole("manager"), async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select("name email role phoneNumber tenantId createdAt avatar twoFactorEnabled");
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found." });
        }
        res.json({ success: true, user });
    } catch (error) {
        console.error("Admin get user error:", error);
        res.status(500).json({ success: false, message: "Unable to fetch user details." });
    }
});

// POST /users/admin — manager+ only, create a new user account
router.post("/users/admin", authMiddleware, requireRole("manager"), async (req, res) => {
    try {
        const name = String(req.body.name || "").trim();
        const email = String(req.body.email || "").trim().toLowerCase();
        const password = String(req.body.password || "");
        const role = String(req.body.role || "user").trim().toLowerCase();
        const phoneNumber = String(req.body.phoneNumber || "").trim();

        if (!name || name.length < 3 || name.length > 50) {
            return res.status(400).json({ success: false, message: "Name must be between 3 and 50 characters." });
        }

        if (!emailPattern.test(email)) {
            return res.status(400).json({ success: false, message: "Please enter a valid email address." });
        }

        if (!password || password.length < 6) {
            return res.status(400).json({ success: false, message: "Password must be at least 6 characters." });
        }

        const validRoles = ["user", "manager", "admin", "viewer"];
        if (!validRoles.includes(role)) {
            return res.status(400).json({ success: false, message: "Invalid role specified." });
        }

        // Only admins can create admin users
        if (role === "admin" && req.userRole !== "admin") {
            return res.status(403).json({ success: false, message: "Only administrators can create admin accounts." });
        }

        const existing = await User.findOne({ email });
        if (existing) {
            return res.status(409).json({ success: false, message: "An account with this email already exists." });
        }

        const passwordHash = await bcrypt.hash(password, 12);
        const tenantId = req.body.tenantId ? String(req.body.tenantId).trim() : (req.tenantId || "default");

        const newUser = await User.create({
            name,
            email,
            password: passwordHash,
            role,
            phoneNumber: phoneNumber || "",
            tenantId,
            twoFactorEnabled: false
        });

        return res.status(201).json({
            success: true,
            message: "User created successfully.",
            user: {
                _id: newUser._id,
                id: newUser._id,
                name: newUser.name,
                email: newUser.email,
                role: newUser.role,
                phoneNumber: newUser.phoneNumber,
                tenantId: newUser.tenantId,
                avatar: newUser.avatar || "",
                createdAt: newUser.createdAt
            }
        });
    } catch (error) {
        console.error("Admin create user error:", error);
        return res.status(500).json({ success: false, message: "Unable to create user right now." });
    }
});

// PUT /users/admin/:id — manager+ only, update user details & role
router.put("/users/admin/:id", authMiddleware, requireRole("manager"), async (req, res) => {
    try {
        const userId = req.params.id;
        const targetUser = await User.findById(userId);

        if (!targetUser) {
            return res.status(404).json({ success: false, message: "User not found." });
        }

        const name = req.body.name !== undefined ? String(req.body.name).trim() : targetUser.name;
        const email = req.body.email !== undefined ? String(req.body.email).trim().toLowerCase() : targetUser.email;
        const role = req.body.role !== undefined ? String(req.body.role).trim().toLowerCase() : targetUser.role;
        const phoneNumber = req.body.phoneNumber !== undefined ? String(req.body.phoneNumber).trim() : targetUser.phoneNumber;
        const newPassword = req.body.password ? String(req.body.password).trim() : null;

        if (name && (name.length < 3 || name.length > 50)) {
            return res.status(400).json({ success: false, message: "Name must be between 3 and 50 characters." });
        }

        if (email && !emailPattern.test(email)) {
            return res.status(400).json({ success: false, message: "Please enter a valid email address." });
        }

        // Check if new email is taken by someone else
        if (email && email !== targetUser.email) {
            const emailTaken = await User.findOne({ email, _id: { $ne: userId } });
            if (emailTaken) {
                return res.status(409).json({ success: false, message: "This email address is already in use by another user." });
            }
        }

        const validRoles = ["user", "manager", "admin", "viewer"];
        if (role && !validRoles.includes(role)) {
            return res.status(400).json({ success: false, message: "Invalid role specified." });
        }

        // Role authorization checks
        if ((role === "admin" || targetUser.role === "admin") && req.userRole !== "admin") {
            return res.status(403).json({ success: false, message: "Only administrators can modify admin accounts or grant admin role." });
        }

        targetUser.name = name;
        targetUser.email = email;
        targetUser.role = role;
        targetUser.phoneNumber = phoneNumber;

        if (newPassword) {
            if (newPassword.length < 6) {
                return res.status(400).json({ success: false, message: "Password must be at least 6 characters." });
            }
            targetUser.password = await bcrypt.hash(newPassword, 12);
        }

        await targetUser.save();

        return res.json({
            success: true,
            message: "User updated successfully.",
            user: {
                _id: targetUser._id,
                id: targetUser._id,
                name: targetUser.name,
                email: targetUser.email,
                role: targetUser.role,
                phoneNumber: targetUser.phoneNumber,
                tenantId: targetUser.tenantId,
                avatar: targetUser.avatar || "",
                createdAt: targetUser.createdAt,
                updatedAt: targetUser.updatedAt
            }
        });
    } catch (error) {
        console.error("Admin update user error:", error);
        return res.status(500).json({ success: false, message: "Unable to update user." });
    }
});

// DELETE /users/admin/:id — manager+ only, delete user
router.delete("/users/admin/:id", authMiddleware, requireRole("manager"), async (req, res) => {
    try {
        const userId = req.params.id;

        // Prevent self deletion from admin management page
        if (req.userId === userId) {
            return res.status(400).json({ success: false, message: "You cannot delete your own account from the user management panel." });
        }

        const targetUser = await User.findById(userId);
        if (!targetUser) {
            return res.status(404).json({ success: false, message: "User not found." });
        }

        // Only admins can delete other admins
        if (targetUser.role === "admin" && req.userRole !== "admin") {
            return res.status(403).json({ success: false, message: "Only administrators can delete admin accounts." });
        }

        // Clean up avatar if present
        if (targetUser.avatar) {
            const avatarPath = path.join(avatarsUploadsDirectory, targetUser.avatar);
            try { fs.unlinkSync(avatarPath); } catch (e) { /* ignore */ }
        }

        await User.findByIdAndDelete(userId);

        return res.json({
            success: true,
            message: `User ${targetUser.name} deleted successfully.`
        });
    } catch (error) {
        console.error("Admin delete user error:", error);
        return res.status(500).json({ success: false, message: "Unable to delete user." });
    }
});

module.exports = router;


