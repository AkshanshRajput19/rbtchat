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
const { avatarsUploadsDirectory, verificationUploadsDirectory } = require("../config/uploads");

// Ensure avatars and verifications directories exist
try {
    fs.mkdirSync(avatarsUploadsDirectory, { recursive: true });
} catch (err) {
    console.warn("Could not create avatars directory:", err.message);
}

try {
    fs.mkdirSync(verificationUploadsDirectory, { recursive: true });
} catch (err) {
    console.warn("Could not create verifications directory:", err.message);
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

const verificationStorage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, verificationUploadsDirectory);
    },
    filename: function (req, file, cb) {
        const safeName = `${Date.now()}-${file.originalname.replace(/[^a-zA-Z0-9.\-]/g, "_")}`;
        cb(null, safeName);
    }
});

const verificationUpload = multer({
    storage: verificationStorage,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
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

        const applicationId = `APP-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
        const passwordHash = await bcrypt.hash(password, 12);
        const user = await User.create({
            name,
            email,
            password: passwordHash,
            phoneNumber: phoneNumber || "",
            tenantId,
            twoFactorEnabled: false,
            approvalStatus: "pending_form",
            applicationId,
            auditTrail: [{
                action: "USER_REGISTERED",
                performedBy: name,
                timestamp: new Date(),
                details: "User account created and pending approval form completion."
            }]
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
                avatar: user.avatar || "",
                approvalStatus: user.approvalStatus || "pending_form",
                applicationId: user.applicationId || applicationId,
                verificationForm: user.verificationForm || {},
                auditTrail: user.auditTrail || []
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

        // Auto approve admin / manager accounts if not set
        let effectiveApprovalStatus = user.approvalStatus;
        if (user.role === "admin" || user.role === "manager") {
            effectiveApprovalStatus = "approved";
        } else if (!effectiveApprovalStatus) {
            effectiveApprovalStatus = "pending_form";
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
                    avatar: user.avatar || "",
                    organization: user.organization || "",
                    designation: user.designation || "",
                    approvalStatus: effectiveApprovalStatus,
                    applicationId: user.applicationId || `APP-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
                    verificationForm: user.verificationForm || {},
                    auditTrail: user.auditTrail || []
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

// Check username availability
router.get("/users/check-username", authMiddleware, async (req, res) => {
    try {
        const rawUsername = String(req.query.username || "").trim().toLowerCase().replace(/^@/, "");
        if (!rawUsername || rawUsername.length < 3) {
            return res.json({ available: false, message: "Username must be at least 3 characters long." });
        }

        const validPattern = /^[a-z0-9_.-]{3,30}$/;
        if (!validPattern.test(rawUsername)) {
            return res.json({ available: false, message: "Username can only contain lowercase letters, numbers, dots, and underscores." });
        }

        const existing = await User.findOne({ username: rawUsername, _id: { $ne: req.userId } });
        if (existing) {
            return res.json({ available: false, message: "Username is already taken by another user." });
        }

        return res.json({ available: true, username: rawUsername });
    } catch (err) {
        console.error("Check username error:", err);
        return res.status(500).json({ available: false, message: "Server error checking username." });
    }
});

// Update mentor profile & details
router.put("/users/profile", authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.userId);
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found." });
        }

        const {
            name,
            username,
            organization,
            designation,
            headline,
            about,
            country,
            state,
            city,
            socialLinks,
            aadhaarNumber,
            panCardNumber,
            domains,
            specialisations
        } = req.body;

        if (name && typeof name === "string" && name.trim()) {
            user.name = name.trim();
        }

        if (username !== undefined) {
            const cleanUsername = String(username || "").trim().toLowerCase().replace(/^@/, "");
            if (cleanUsername) {
                const validPattern = /^[a-z0-9_.-]{3,30}$/;
                if (!validPattern.test(cleanUsername)) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid username format. Use 3-30 characters with lowercase letters, numbers, dots, or underscores."
                    });
                }
                const existing = await User.findOne({ username: cleanUsername, _id: { $ne: req.userId } });
                if (existing) {
                    return res.status(400).json({
                        success: false,
                        message: `Username @${cleanUsername} is already taken. Please choose another unique username.`
                    });
                }
                user.username = cleanUsername;
            }
        }

        if (organization !== undefined) user.organization = String(organization || "").trim();
        if (designation !== undefined) user.designation = String(designation || "").trim();
        if (headline !== undefined) user.headline = String(headline || "").trim();
        if (about !== undefined) user.about = String(about || "").trim();
        if (country !== undefined) user.country = String(country || "India").trim();
        if (state !== undefined) user.state = String(state || "").trim();
        if (city !== undefined) user.city = String(city || "").trim();

        if (socialLinks && typeof socialLinks === "object") {
            user.socialLinks = {
                website: String(socialLinks.website || "").trim(),
                linkedin: String(socialLinks.linkedin || "").trim(),
                xTwitter: String(socialLinks.xTwitter || "").trim(),
                youtube: String(socialLinks.youtube || "").trim(),
                facebook: String(socialLinks.facebook || "").trim(),
                instagram: String(socialLinks.instagram || "").trim()
            };
        }

        if (aadhaarNumber !== undefined) user.aadhaarNumber = String(aadhaarNumber || "").trim();
        if (panCardNumber !== undefined) user.panCardNumber = String(panCardNumber || "").trim();

        if (Array.isArray(domains)) {
            user.domains = domains.slice(0, 5).map(d => String(d).trim()).filter(Boolean);
        }

        if (Array.isArray(specialisations)) {
            user.specialisations = specialisations.slice(0, 5).map(s => String(s).trim()).filter(Boolean);
        }

        await user.save();

        const updatedUserData = {
            id: user._id,
            _id: user._id,
            name: user.name,
            username: user.username || "",
            email: user.email,
            role: user.role,
            phoneNumber: user.phoneNumber || "",
            tenantId: user.tenantId,
            avatar: user.avatar || "",
            organization: user.organization || "",
            designation: user.designation || "",
            headline: user.headline || "",
            about: user.about || "",
            country: user.country || "India",
            state: user.state || "",
            city: user.city || "",
            socialLinks: user.socialLinks || {
                website: "",
                linkedin: "",
                xTwitter: "",
                youtube: "",
                facebook: "",
                instagram: ""
            },
            aadhaarNumber: user.aadhaarNumber || "",
            panCardNumber: user.panCardNumber || "",
            domains: user.domains || [],
            specialisations: user.specialisations || []
        };

        return res.json({
            success: true,
            message: "Profile updated successfully.",
            user: updatedUserData
        });
    } catch (error) {
        console.error("Profile update error:", error);
        return res.status(500).json({ success: false, message: "Unable to update profile." });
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

// GET /users/admin/pending-approvals — List all pending/under review applications
router.get("/users/admin/pending-approvals", authMiddleware, requireRole("manager"), async (req, res) => {
    try {
        const query = {
            role: { $nin: ["admin", "manager"] }
        };

        if (req.query.status) {
            query.approvalStatus = req.query.status;
        }

        const rawUsers = await User.find(query)
            .select("name username email avatar role phoneNumber organization designation headline about country state city approvalStatus applicationId verificationForm auditTrail createdAt updatedAt")
            .sort({ "verificationForm.submittedAt": -1, createdAt: -1 });

        const users = rawUsers.map((u) => {
            const userObj = u.toObject();
            if (!userObj.approvalStatus) {
                userObj.approvalStatus = "pending_form";
            }
            if (!userObj.applicationId) {
                userObj.applicationId = `APP-${new Date(userObj.createdAt || Date.now()).getFullYear()}-${userObj._id.toString().slice(-4)}`;
            }
            if (!userObj.verificationForm) {
                userObj.verificationForm = {};
            }
            return userObj;
        });

        return res.json({
            success: true,
            applications: users
        });
    } catch (error) {
        console.error("Get pending approvals error:", error);
        return res.status(500).json({ success: false, message: "Failed to load approval applications.", error: error.message });
    }
});

// POST /users/admin/review-application — Approve, reject, or request changes
router.post("/users/admin/review-application", authMiddleware, requireRole("manager"), async (req, res) => {
    try {
        const { targetUserId, action, reviewNotes } = req.body;

        if (!targetUserId || !["approve", "reject", "request_changes"].includes(action)) {
            return res.status(400).json({
                success: false,
                message: "Valid targetUserId and action ('approve', 'reject', 'request_changes') are required."
            });
        }

        const targetUser = await User.findById(targetUserId);
        if (!targetUser) {
            return res.status(404).json({ success: false, message: "Applicant user not found." });
        }

        const reviewer = await User.findById(req.userId);
        const reviewerName = reviewer ? reviewer.name : "Super Admin";
        const now = new Date();

        let nextStatus = "under_review";
        let auditAction = "ADMIN_REVIEWED";
        let auditDetails = reviewNotes || "";

        if (action === "approve") {
            nextStatus = "approved";
            auditAction = "APPLICATION_APPROVED";
            auditDetails = auditDetails || "Super Admin approved application. Ecosystem dashboard access granted.";
        } else if (action === "reject") {
            nextStatus = "rejected";
            auditAction = "APPLICATION_REJECTED";
            auditDetails = auditDetails || "Super Admin rejected application.";
        } else if (action === "request_changes") {
            nextStatus = "changes_requested";
            auditAction = "CHANGES_REQUESTED";
            auditDetails = auditDetails || "Super Admin requested revisions on verification form.";
        }

        targetUser.approvalStatus = nextStatus;
        if (!targetUser.verificationForm) {
            targetUser.verificationForm = {};
        }
        targetUser.verificationForm.reviewedAt = now;
        targetUser.verificationForm.reviewedBy = reviewerName;
        targetUser.verificationForm.reviewNotes = reviewNotes || "";

        if (!Array.isArray(targetUser.auditTrail)) {
            targetUser.auditTrail = [];
        }

        targetUser.auditTrail.push({
            action: auditAction,
            performedBy: reviewerName,
            timestamp: now,
            details: auditDetails
        });

        await targetUser.save();

        // Broadcast real-time status update
        const io = req.app.get("io");
        if (io) {
            io.emit("approval-status-updated", {
                userId: targetUser._id,
                approvalStatus: targetUser.approvalStatus,
                applicationId: targetUser.applicationId,
                reviewNotes: targetUser.verificationForm.reviewNotes
            });
        }

        return res.json({
            success: true,
            message: `Application marked as ${nextStatus} successfully.`,
            user: {
                id: targetUser._id,
                name: targetUser.name,
                email: targetUser.email,
                role: targetUser.role,
                approvalStatus: targetUser.approvalStatus,
                applicationId: targetUser.applicationId,
                verificationForm: targetUser.verificationForm,
                auditTrail: targetUser.auditTrail
            }
        });
    } catch (error) {
        console.error("Review application error:", error);
        return res.status(500).json({ success: false, message: "Unable to complete application review." });
    }
});

// POST /users/admin/create-applicant — manager+ only, create a new approval application directly
router.post("/users/admin/create-applicant", authMiddleware, requireRole("manager"), async (req, res) => {
    try {
        const name = String(req.body.name || "").trim();
        const email = String(req.body.email || "").trim().toLowerCase();
        const rawUsername = String(req.body.username || "").trim().toLowerCase();
        const password = String(req.body.password || "RBTChat@2026");
        const phoneNumber = String(req.body.phoneNumber || "").trim();
        const entityName = String(req.body.entityName || req.body.organization || name).trim();
        const industrySector = String(req.body.industrySector || "Technology & Software").trim();
        const taxId = String(req.body.taxId || "").trim();
        const operationalOverview = String(req.body.operationalOverview || "").trim();
        const role = String(req.body.role || "user").trim().toLowerCase();
        const approvalStatus = String(req.body.approvalStatus || "under_review").trim().toLowerCase();

        if (!name || name.length < 3 || name.length > 50) {
            return res.status(400).json({ success: false, message: "Name must be between 3 and 50 characters." });
        }

        if (!emailPattern.test(email)) {
            return res.status(400).json({ success: false, message: "Please enter a valid email address." });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ success: false, message: "An account with this email address already exists." });
        }

        let username = rawUsername;
        if (!username) {
            const baseUsername = email.split("@")[0].replace(/[^a-zA-Z0-9_]/g, "").toLowerCase().slice(0, 20);
            username = `${baseUsername || "user"}_${Date.now().toString().slice(-4)}`;
        }

        const existingUsername = await User.findOne({ username });
        if (existingUsername) {
            username = `${username}_${Date.now().toString().slice(-4)}`;
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const randomSuffix = Math.random().toString(36).substring(2, 6).toUpperCase();
        const applicationId = `APP-${new Date().getFullYear()}-${randomSuffix}`;
        const now = new Date();

        const reviewer = await User.findById(req.userId);
        const reviewerName = reviewer ? reviewer.name : "Admin";

        const newUser = new User({
            name,
            email,
            username,
            password: hashedPassword,
            phoneNumber,
            role,
            organization: entityName,
            approvalStatus,
            applicationId,
            verificationForm: {
                entityName,
                taxId: taxId || "MANUAL_ENTRY",
                industrySector,
                yearsExperience: "1+",
                operationalOverview: operationalOverview || "Applicant added by workspace administrator.",
                confirmedAccurate: true,
                submittedAt: now,
                reviewedAt: approvalStatus === "approved" || approvalStatus === "rejected" ? now : undefined,
                reviewedBy: approvalStatus === "approved" || approvalStatus === "rejected" ? reviewerName : "",
                reviewNotes: req.body.reviewNotes || ""
            },
            auditTrail: [{
                action: "APPLICATION_CREATED_BY_ADMIN",
                performedBy: reviewerName,
                timestamp: now,
                details: `Manual approval entry created by ${reviewerName} with status '${approvalStatus}'.`
            }],
            tenantId: req.tenantId || "default"
        });

        await newUser.save();

        const userObj = newUser.toObject();
        delete userObj.password;

        const io = req.app.get("io");
        if (io) {
            io.emit("new-approval-application", {
                userId: newUser._id,
                name: newUser.name,
                email: newUser.email,
                applicationId: newUser.applicationId,
                approvalStatus: newUser.approvalStatus
            });
        }

        return res.status(201).json({
            success: true,
            message: "Applicant created successfully.",
            application: userObj
        });
    } catch (error) {
        console.error("Create applicant error:", error);
        return res.status(500).json({ success: false, message: "Failed to create applicant.", error: error.message });
    }
});

// PUT /users/admin/application/:id — manager+ only, edit an application/applicant
router.put("/users/admin/application/:id", authMiddleware, requireRole("manager"), async (req, res) => {
    try {
        const targetUser = await User.findById(req.params.id);
        if (!targetUser) {
            return res.status(404).json({ success: false, message: "Application/User not found." });
        }

        const {
            name,
            username,
            phoneNumber,
            role,
            approvalStatus,
            organization,
            verificationForm,
            reviewNotes
        } = req.body;

        if (name && (name.length < 3 || name.length > 50)) {
            return res.status(400).json({ success: false, message: "Name must be between 3 and 50 characters." });
        }

        if (name) targetUser.name = name;
        if (phoneNumber !== undefined) targetUser.phoneNumber = phoneNumber;
        if (organization !== undefined) targetUser.organization = organization;
        if (role && ["user", "manager", "viewer"].includes(role)) {
            targetUser.role = role;
        }

        if (username && username !== targetUser.username) {
            const existing = await User.findOne({ username: username.toLowerCase().trim(), _id: { $ne: targetUser._id } });
            if (existing) {
                return res.status(400).json({ success: false, message: "Username is already taken." });
            }
            targetUser.username = username.toLowerCase().trim();
        }

        if (approvalStatus && ["pending_form", "under_review", "approved", "rejected", "changes_requested"].includes(approvalStatus)) {
            targetUser.approvalStatus = approvalStatus;
        }

        if (!targetUser.verificationForm) {
            targetUser.verificationForm = {};
        }

        if (verificationForm && typeof verificationForm === "object") {
            if (verificationForm.entityName !== undefined) targetUser.verificationForm.entityName = verificationForm.entityName;
            if (verificationForm.industrySector !== undefined) targetUser.verificationForm.industrySector = verificationForm.industrySector;
            if (verificationForm.taxId !== undefined) targetUser.verificationForm.taxId = verificationForm.taxId;
            if (verificationForm.yearsExperience !== undefined) targetUser.verificationForm.yearsExperience = verificationForm.yearsExperience;
            if (verificationForm.websiteUrl !== undefined) targetUser.verificationForm.websiteUrl = verificationForm.websiteUrl;
            if (verificationForm.officeAddress !== undefined) targetUser.verificationForm.officeAddress = verificationForm.officeAddress;
            if (verificationForm.operationalOverview !== undefined) targetUser.verificationForm.operationalOverview = verificationForm.operationalOverview;
            if (verificationForm.reviewNotes !== undefined) targetUser.verificationForm.reviewNotes = verificationForm.reviewNotes;
        }

        if (reviewNotes !== undefined) {
            targetUser.verificationForm.reviewNotes = reviewNotes;
        }

        const reviewer = await User.findById(req.userId);
        const reviewerName = reviewer ? reviewer.name : "Admin";
        const now = new Date();

        if (!Array.isArray(targetUser.auditTrail)) {
            targetUser.auditTrail = [];
        }

        targetUser.auditTrail.push({
            action: "APPLICATION_EDITED_BY_ADMIN",
            performedBy: reviewerName,
            timestamp: now,
            details: `Application details modified by ${reviewerName}. Status: ${targetUser.approvalStatus}`
        });

        await targetUser.save();

        const io = req.app.get("io");
        if (io) {
            io.emit("approval-status-updated", {
                userId: targetUser._id,
                approvalStatus: targetUser.approvalStatus,
                applicationId: targetUser.applicationId,
                reviewNotes: targetUser.verificationForm?.reviewNotes
            });
        }

        const userObj = targetUser.toObject();
        delete userObj.password;

        return res.json({
            success: true,
            message: "Application updated successfully.",
            application: userObj
        });
    } catch (error) {
        console.error("Update application error:", error);
        return res.status(500).json({ success: false, message: "Unable to update application.", error: error.message });
    }
});

// DELETE /users/admin/application/:id — manager+ only, delete an application/applicant
router.delete("/users/admin/application/:id", authMiddleware, requireRole("manager"), async (req, res) => {
    try {
        const targetUserId = req.params.id;
        if (targetUserId === req.userId) {
            return res.status(400).json({ success: false, message: "You cannot delete your own account." });
        }

        const targetUser = await User.findById(targetUserId);
        if (!targetUser) {
            return res.status(404).json({ success: false, message: "Application/User not found." });
        }

        if (targetUser.role === "admin" && req.userRole !== "admin") {
            return res.status(403).json({ success: false, message: "Only administrators can delete admin accounts." });
        }

        await User.findByIdAndDelete(targetUserId);

        const io = req.app.get("io");
        if (io) {
            io.emit("approval-status-updated", {
                userId: targetUserId,
                deleted: true
            });
        }

        return res.json({
            success: true,
            message: `Application for ${targetUser.name} deleted successfully.`,
            deletedId: targetUserId
        });
    } catch (error) {
        console.error("Delete application error:", error);
        return res.status(500).json({ success: false, message: "Failed to delete application.", error: error.message });
    }
});

// POST /users/admin/bulk-approval-action — manager+ only, bulk approve, reject, or delete
router.post("/users/admin/bulk-approval-action", authMiddleware, requireRole("manager"), async (req, res) => {
    try {
        const { action, userIds, reviewNotes } = req.body;
        if (!Array.isArray(userIds) || userIds.length === 0) {
            return res.status(400).json({ success: false, message: "Please provide a non-empty array of user IDs." });
        }

        if (!["approve", "reject", "delete"].includes(action)) {
            return res.status(400).json({ success: false, message: "Valid action ('approve', 'reject', 'delete') is required." });
        }

        const reviewer = await User.findById(req.userId);
        const reviewerName = reviewer ? reviewer.name : "Super Admin";
        const now = new Date();

        if (action === "delete") {
            const filteredIds = userIds.filter((id) => id !== req.userId);
            await User.deleteMany({ _id: { $in: filteredIds }, role: { $ne: "admin" } });

            const io = req.app.get("io");
            if (io) {
                io.emit("approval-status-updated", { bulkDeleted: true, userIds: filteredIds });
            }

            return res.json({
                success: true,
                message: `Bulk delete completed for ${filteredIds.length} application(s).`,
                affectedCount: filteredIds.length
            });
        }

        const nextStatus = action === "approve" ? "approved" : "rejected";
        const auditAction = action === "approve" ? "BULK_APPLICATION_APPROVED" : "BULK_APPLICATION_REJECTED";
        const notes = reviewNotes || `Bulk ${action} action performed by ${reviewerName}.`;

        const users = await User.find({ _id: { $in: userIds } });
        for (const u of users) {
            u.approvalStatus = nextStatus;
            if (!u.verificationForm) u.verificationForm = {};
            u.verificationForm.reviewedAt = now;
            u.verificationForm.reviewedBy = reviewerName;
            u.verificationForm.reviewNotes = notes;

            if (!Array.isArray(u.auditTrail)) u.auditTrail = [];
            u.auditTrail.push({
                action: auditAction,
                performedBy: reviewerName,
                timestamp: now,
                details: notes
            });
            await u.save();
        }

        const io = req.app.get("io");
        if (io) {
            io.emit("approval-status-updated", { bulkUpdated: true, userIds, status: nextStatus });
        }

        return res.json({
            success: true,
            message: `Bulk ${action} completed for ${users.length} application(s).`,
            affectedCount: users.length
        });
    } catch (error) {
        console.error("Bulk approval action error:", error);
        return res.status(500).json({ success: false, message: "Failed to perform bulk action.", error: error.message });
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

// ═══════════════════════════════════════════════════════════════════════════
// ECOSYSTEM VERIFICATION & APPROVAL ENDPOINTS
// ═══════════════════════════════════════════════════════════════════════════

// GET /users/approval-status — Get current user's approval details
router.get("/users/approval-status", authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.userId);
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found." });
        }

        let effectiveStatus = user.approvalStatus;
        if (user.role === "admin" || user.role === "manager") {
            effectiveStatus = "approved";
        } else if (!effectiveStatus) {
            effectiveStatus = "pending_form";
        }

        const applicationId = user.applicationId || `APP-${new Date().getFullYear()}-${user._id.toString().slice(-4)}`;

        return res.json({
            success: true,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                phoneNumber: user.phoneNumber || "",
                organization: user.organization || "",
                designation: user.designation || "",
                approvalStatus: effectiveStatus,
                applicationId,
                verificationForm: user.verificationForm || {},
                auditTrail: user.auditTrail || [],
                createdAt: user.createdAt
            }
        });
    } catch (error) {
        console.error("Get approval status error:", error);
        return res.status(500).json({ success: false, message: "Could not fetch approval status." });
    }
});

// POST /users/verification-upload — Upload document for verification form
router.post("/users/verification-upload", authMiddleware, verificationUpload.single("file"), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, message: "No document file uploaded." });
        }

        const fileUrl = `/uploads/verifications/${req.file.filename}`;
        return res.json({
            success: true,
            message: "Document uploaded successfully.",
            filename: req.file.filename,
            originalName: req.file.originalname,
            url: fileUrl
        });
    } catch (error) {
        console.error("Verification doc upload error:", error);
        return res.status(500).json({ success: false, message: error.message || "Failed to upload document." });
    }
});

// POST /users/verification-form — Submit verification form responses
router.post("/users/verification-form", authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.userId);
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found." });
        }

        const {
            entityName,
            taxId,
            industrySector,
            yearsExperience,
            websiteUrl,
            officeAddress,
            operationalOverview,
            idDocument,
            idDocumentName,
            incorporationDoc,
            incorporationDocName,
            confirmedAccurate
        } = req.body;

        const effectiveEntityName = String(entityName || user.organization || user.name || "Member Organization").trim();
        const effectiveTaxId = String(taxId || "N/A").trim();
        const effectiveIndustrySector = String(industrySector || "EdTech").trim();
        const effectiveYears = String(yearsExperience || "1").trim();
        const effectiveWebsite = String(websiteUrl || "").trim();
        const effectiveAddress = String(officeAddress || "Registered Workspace / Remote").trim();
        const effectiveOverview = String(operationalOverview || "Institutional member verification and ecosystem onboarding.").trim();

        const now = new Date();
        const applicationId = user.applicationId || `APP-${now.getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

        user.applicationId = applicationId;
        user.approvalStatus = "under_review";
        user.organization = effectiveEntityName;
        user.verificationForm = {
            entityName: effectiveEntityName,
            taxId: effectiveTaxId,
            industrySector: effectiveIndustrySector,
            yearsExperience: effectiveYears,
            websiteUrl: effectiveWebsite,
            officeAddress: effectiveAddress,
            operationalOverview: effectiveOverview,
            idDocument: idDocument || user.verificationForm?.idDocument || "",
            idDocumentName: idDocumentName || user.verificationForm?.idDocumentName || "",
            incorporationDoc: incorporationDoc || user.verificationForm?.incorporationDoc || "",
            incorporationDocName: incorporationDocName || user.verificationForm?.incorporationDocName || "",
            confirmedAccurate: true,
            submittedAt: now,
            reviewNotes: ""
        };

        if (!Array.isArray(user.auditTrail)) {
            user.auditTrail = [];
        }

        const docsUploaded = [
            user.verificationForm.idDocument ? "ID Document" : "",
            user.verificationForm.incorporationDoc ? "Registration Proof" : ""
        ].filter(Boolean).join(" & ");

        user.auditTrail.push({
            action: "FORM_SUBMITTED",
            performedBy: user.name || "User",
            timestamp: now,
            details: `Applicant submitted verification form ${docsUploaded ? `with ${docsUploaded}` : ""} for Super Admin review.`
        });

        await user.save();

        // Emit real-time notification to admins and socket listeners
        const io = req.app.get("io");
        if (io) {
            io.emit("new-approval-application", {
                userId: user._id,
                name: user.name,
                email: user.email,
                applicationId: user.applicationId,
                organization: user.organization,
                approvalStatus: user.approvalStatus,
                submittedAt: now
            });
            io.emit("approval-status-updated", {
                userId: user._id,
                approvalStatus: user.approvalStatus,
                applicationId: user.applicationId
            });
        }

        return res.json({
            success: true,
            message: "Verification form submitted successfully for Super Admin review.",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                approvalStatus: user.approvalStatus,
                applicationId: user.applicationId,
                organization: user.organization,
                verificationForm: user.verificationForm,
                auditTrail: user.auditTrail
            }
        });
    } catch (error) {
        console.error("Submit verification form error:", error);
        return res.status(500).json({ success: false, message: "Could not submit verification form." });
    }
});

// ═════════════════════════════════════════════════════════════════════════════
// WALLET & RAZORPAY INTEGRATION ENDPOINTS
// ═════════════════════════════════════════════════════════════════════════════
const Razorpay = require("razorpay");
const crypto = require("crypto");

const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID || "rzp_test_TCHYStjIcvKx19",
    key_secret: process.env.RAZORPAY_KEY_SECRET || "0Gr5e58cMFs9jai2RgDEzDgK",
});

// GET /users/wallet/config — Get Razorpay Key ID
router.get("/users/wallet/config", (req, res) => {
    return res.json({
        success: true,
        keyId: process.env.RAZORPAY_KEY_ID || "rzp_test_TCHYStjIcvKx19",
        currency: "INR",
        rate: "1 INR = 1 Credit",
        minDepositInr: 500,
    });
});

// POST /users/wallet/create-order — Create Razorpay order for credits top-up
router.post("/users/wallet/create-order", authMiddleware, async (req, res) => {
    try {
        const { amountInr } = req.body;
        const amountNum = Number(amountInr);

        if (!amountNum || amountNum < 500) {
            return res.status(400).json({
                success: false,
                message: "Minimum deposit amount is ₹500 (500 Credits).",
            });
        }

        const receipt = `rcpt_${Date.now().toString().slice(-8)}_${(req.userId || "usr").toString().slice(-6)}`;
        const options = {
            amount: Math.round(amountNum * 100), // amount in paise
            currency: "INR",
            receipt,
            notes: {
                userId: (req.userId || "").toString(),
                credits: amountNum,
                platform: "RBTChat Wallet",
            },
        };

        const order = await razorpay.orders.create(options);

        return res.json({
            success: true,
            order,
            keyId: process.env.RAZORPAY_KEY_ID || "rzp_test_TCHYStjIcvKx19",
        });
    } catch (error) {
        console.error("Razorpay order creation error:", error);
        return res.status(500).json({
            success: false,
            message: error.message || "Failed to initiate Razorpay order.",
        });
    }
});

// POST /users/wallet/verify-payment — Verify Razorpay signature & credit wallet
router.post("/users/wallet/verify-payment", authMiddleware, async (req, res) => {
    try {
        const {
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature,
            amountInr,
        } = req.body;

        if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
            return res.status(400).json({
                success: false,
                message: "Payment credentials and signature are required.",
            });
        }

        const secret = process.env.RAZORPAY_KEY_SECRET || "0Gr5e58cMFs9jai2RgDEzDgK";
        const hmac = crypto.createHmac("sha256", secret);
        hmac.update(`${razorpay_order_id}|${razorpay_payment_id}`);
        const generatedSignature = hmac.digest("hex");

        const isMatch = generatedSignature === razorpay_signature;
        if (!isMatch) {
            return res.status(400).json({
                success: false,
                message: "Invalid Razorpay payment signature.",
            });
        }

        const user = await User.findById(req.userId);
        if (user) {
            user.walletBalance = (user.walletBalance || 0) + Number(amountInr);
            await user.save();
        }

        return res.json({
            success: true,
            message: `Payment verified successfully! ${Number(amountInr)} Credits added.`,
            paymentId: razorpay_payment_id,
            orderId: razorpay_order_id,
            creditsAdded: Number(amountInr),
            newBalance: user ? user.walletBalance : undefined,
        });
    } catch (error) {
        console.error("Razorpay payment verification error:", error);
        return res.status(500).json({
            success: false,
            message: "Could not verify payment.",
        });
    }
});

module.exports = router;


