const mongoose = require("mongoose");

const TICKET_CATEGORIES = [
  "bug",
  "technical",
  "account",
  "billing",
  "feature",
  "other",
];

const TICKET_PRIORITIES = ["low", "medium", "high", "urgent"];

const TICKET_STATUSES = ["open", "in-progress", "resolved", "closed"];

const replySchema = new mongoose.Schema(
  {
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    authorName: {
      type: String,
      trim: true,
      default: "",
    },
    isStaff: {
      type: Boolean,
      default: false,
    },
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const ticketSchema = new mongoose.Schema({
  tenantId: {
    type: String,
    required: true,
    trim: true,
  },

  ticketNumber: {
    type: String,
    required: true,
    trim: true,
  },

  raisedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },

  subject: {
    type: String,
    required: true,
    trim: true,
    maxlength: 120,
  },

  description: {
    type: String,
    required: true,
    trim: true,
    maxlength: 4000,
  },

  category: {
    type: String,
    enum: TICKET_CATEGORIES,
    default: "other",
  },

  priority: {
    type: String,
    enum: TICKET_PRIORITIES,
    default: "medium",
  },

  status: {
    type: String,
    enum: TICKET_STATUSES,
    default: "open",
  },

  attachmentUrl: {
    type: String,
    trim: true,
    default: "",
  },

  replies: {
    type: [replySchema],
    default: [],
  },

  resolvedAt: {
    type: Date,
    default: null,
  },
}, { timestamps: true });

ticketSchema.index({ tenantId: 1, createdAt: -1 });
ticketSchema.index({ tenantId: 1, raisedBy: 1, createdAt: -1 });
ticketSchema.index({ tenantId: 1, status: 1 });

const Ticket = mongoose.model("Ticket", ticketSchema);

module.exports = Ticket;
module.exports.TICKET_CATEGORIES = TICKET_CATEGORIES;
module.exports.TICKET_PRIORITIES = TICKET_PRIORITIES;
module.exports.TICKET_STATUSES = TICKET_STATUSES;
