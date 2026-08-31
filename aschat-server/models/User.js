const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true,
        trim: true,
        minlength: 4,
        maxlength: 50
    },

    username: {
        type: String,
        trim: true,
        lowercase: true,
        sparse: true,
        unique: true
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    password: {
        type: String,
        required: true,
        select: false
    },

    twoFactorEnabled: {
        type: Boolean,
        default: false
    },

    phoneNumber: {
        type: String,
        trim: true,
        default: ""
    },

    avatar: {
        type: String,
        trim: true,
        default: ""
    },

    organization: {
        type: String,
        trim: true,
        default: ""
    },

    designation: {
        type: String,
        trim: true,
        default: ""
    },

    headline: {
        type: String,
        trim: true,
        default: ""
    },

    about: {
        type: String,
        trim: true,
        default: ""
    },

    country: {
        type: String,
        trim: true,
        default: "India"
    },

    state: {
        type: String,
        trim: true,
        default: ""
    },

    city: {
        type: String,
        trim: true,
        default: ""
    },

    socialLinks: {
        website: { type: String, trim: true, default: "" },
        linkedin: { type: String, trim: true, default: "" },
        xTwitter: { type: String, trim: true, default: "" },
        youtube: { type: String, trim: true, default: "" },
        facebook: { type: String, trim: true, default: "" },
        instagram: { type: String, trim: true, default: "" }
    },

    aadhaarNumber: {
        type: String,
        trim: true,
        default: ""
    },

    panCardNumber: {
        type: String,
        trim: true,
        default: ""
    },

    domains: {
        type: [String],
        default: []
    },

    specialisations: {
        type: [String],
        default: []
    },

    approvalStatus: {
        type: String,
        enum: ["pending_form", "under_review", "approved", "rejected", "changes_requested"],
        default: "pending_form"
    },

    applicationId: {
        type: String,
        trim: true,
        default: ""
    },

    verificationForm: {
        entityName: { type: String, trim: true, default: "" },
        taxId: { type: String, trim: true, default: "" },
        industrySector: { type: String, trim: true, default: "" },
        yearsExperience: { type: String, trim: true, default: "" },
        websiteUrl: { type: String, trim: true, default: "" },
        officeAddress: { type: String, trim: true, default: "" },
        operationalOverview: { type: String, trim: true, default: "" },
        idDocument: { type: String, trim: true, default: "" },
        idDocumentName: { type: String, trim: true, default: "" },
        incorporationDoc: { type: String, trim: true, default: "" },
        incorporationDocName: { type: String, trim: true, default: "" },
        confirmedAccurate: { type: Boolean, default: false },
        submittedAt: { type: Date },
        reviewedAt: { type: Date },
        reviewedBy: { type: String, default: "" },
        reviewNotes: { type: String, default: "" }
    },

    auditTrail: [{
        action: { type: String, required: true },
        performedBy: { type: String, default: "System" },
        timestamp: { type: Date, default: Date.now },
        details: { type: String, default: "" }
    }],

    tenantId: {
        type: String,
        required: true,
        trim: true,
        default: "default"
    },

    role: {
        type: String,
        enum: ["user", "admin", "manager", "viewer"],
        default: "user"
    },

    otpCode: {
        type: String,
        select: false
    },

    otpExpiresAt: {
        type: Date,
        select: false
    }

}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);

