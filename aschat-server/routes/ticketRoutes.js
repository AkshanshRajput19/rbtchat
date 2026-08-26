const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const mongoose = require("mongoose");
const Ticket = require("../models/Ticket");
const {
  TICKET_CATEGORIES,
  TICKET_PRIORITIES,
  TICKET_STATUSES,
} = require("../models/Ticket");
const User = require("../models/User");
const { ticketsUploadsDirectory } = require("../config/uploads");
const { authMiddleware, requireRole } = require("../middleware/authMiddleware");

const router = express.Router();
router.use(authMiddleware);

const uploadsDirectory = ticketsUploadsDirectory;
fs.mkdirSync(uploadsDirectory, { recursive: true });

const storage = multer.diskStorage({
  destination: uploadsDirectory,
  filename: (req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    callback(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${extension}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, callback) => {
    if (!file.mimetype.startsWith("image/")) {
      return callback(new Error("Only image files can be attached to a ticket."));
    }
    callback(null, true);
  },
});

const STAFF_ROLES = new Set(["manager", "admin"]);
const isStaffRequest = (req) => STAFF_ROLES.has(req.userRole);

const createTicketNumber = () =>
  `TKT-${Date.now().toString(36).toUpperCase()}${Math.random()
    .toString(36)
    .slice(2, 5)
    .toUpperCase()}`;

const removeAttachmentFile = (attachmentUrl) => {
  if (!attachmentUrl) return;
  const fileName = path.basename(attachmentUrl);
  const filePath = path.join(uploadsDirectory, fileName);
  fs.promises.unlink(filePath).catch(() => {
    // Attachment already gone — nothing to clean up.
  });
};

/**
 * Loads a ticket inside the caller's tenant and checks that the caller is
 * either the reporter or a staff member. Returns { ticket } on success or
 * { error: { status, message } } so each handler responds identically.
 */
const loadTicketForUser = async (req, ticketId) => {
  if (!mongoose.isValidObjectId(ticketId)) {
    return { error: { status: 404, message: "Ticket not found." } };
  }

  const ticket = await Ticket.findOne({
    _id: ticketId,
    tenantId: req.tenantId,
  }).populate("raisedBy", "name email avatar role");

  if (!ticket) {
    return { error: { status: 404, message: "Ticket not found." } };
  }

  const reporterId = ticket.raisedBy?._id || ticket.raisedBy;
  const isOwner = String(reporterId) === String(req.userId);

  if (!isOwner && !isStaffRequest(req)) {
    return { error: { status: 403, message: "You cannot access this ticket." } };
  }

  return { ticket, isOwner };
};

// ── List tickets ──────────────────────────────────────────────────────────────
router.get("/", async (req, res) => {
  try {
    const wantsAll = String(req.query.scope || "").toLowerCase() === "all";

    if (wantsAll && !isStaffRequest(req)) {
      return res.status(403).json({
        success: false,
        message: "Only managers and administrators can view all tickets.",
      });
    }

    const query = { tenantId: req.tenantId };
    if (!wantsAll) {
      query.raisedBy = req.userId;
    }

    const status = String(req.query.status || "").trim();
    if (status && TICKET_STATUSES.includes(status)) {
      query.status = status;
    }

    const category = String(req.query.category || "").trim();
    if (category && TICKET_CATEGORIES.includes(category)) {
      query.category = category;
    }

    const tickets = await Ticket.find(query)
      .populate("raisedBy", "name email avatar role")
      .sort({ createdAt: -1 })
      .limit(200);

    return res.json({ success: true, tickets, scope: wantsAll ? "all" : "mine" });
  } catch (error) {
    console.error("List tickets error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Unable to load tickets." });
  }
});

// ── Status counts for the header pills ────────────────────────────────────────
router.get("/stats", async (req, res) => {
  try {
    const wantsAll = String(req.query.scope || "").toLowerCase() === "all";

    if (wantsAll && !isStaffRequest(req)) {
      return res.status(403).json({
        success: false,
        message: "Only managers and administrators can view all tickets.",
      });
    }

    const match = { tenantId: req.tenantId };
    if (!wantsAll) {
      match.raisedBy = new mongoose.Types.ObjectId(String(req.userId));
    }

    const grouped = await Ticket.aggregate([
      { $match: match },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);

    const stats = TICKET_STATUSES.reduce(
      (accumulator, status) => ({ ...accumulator, [status]: 0 }),
      {}
    );

    let total = 0;
    grouped.forEach((entry) => {
      if (entry._id in stats) {
        stats[entry._id] = entry.count;
      }
      total += entry.count;
    });

    return res.json({ success: true, stats, total });
  } catch (error) {
    console.error("Ticket stats error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Unable to load ticket stats." });
  }
});

// ── Single ticket ─────────────────────────────────────────────────────────────
router.get("/:id", async (req, res) => {
  try {
    const { ticket, error } = await loadTicketForUser(req, req.params.id);
    if (error) {
      return res.status(error.status).json({ success: false, message: error.message });
    }

    return res.json({ success: true, ticket });
  } catch (error) {
    console.error("Get ticket error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Unable to load this ticket." });
  }
});

// ── Raise a ticket ────────────────────────────────────────────────────────────
router.post("/", upload.single("attachment"), async (req, res) => {
  try {
    const subject = String(req.body.subject || "").trim();
    const description = String(req.body.description || "").trim();
    const category = String(req.body.category || "other").trim();
    const priority = String(req.body.priority || "medium").trim();

    if (subject.length < 5) {
      removeAttachmentFile(req.file ? `/uploads/tickets/${req.file.filename}` : "");
      return res.status(400).json({
        success: false,
        message: "Subject must be at least 5 characters.",
      });
    }

    if (description.length < 10) {
      removeAttachmentFile(req.file ? `/uploads/tickets/${req.file.filename}` : "");
      return res.status(400).json({
        success: false,
        message: "Please describe the issue in at least 10 characters.",
      });
    }

    if (!TICKET_CATEGORIES.includes(category)) {
      removeAttachmentFile(req.file ? `/uploads/tickets/${req.file.filename}` : "");
      return res
        .status(400)
        .json({ success: false, message: "Choose a valid issue category." });
    }

    if (!TICKET_PRIORITIES.includes(priority)) {
      removeAttachmentFile(req.file ? `/uploads/tickets/${req.file.filename}` : "");
      return res
        .status(400)
        .json({ success: false, message: "Choose a valid priority level." });
    }

    const ticket = await Ticket.create({
      tenantId: req.tenantId,
      ticketNumber: createTicketNumber(),
      raisedBy: req.userId,
      subject,
      description,
      category,
      priority,
      attachmentUrl: req.file ? `/uploads/tickets/${req.file.filename}` : "",
    });

    await ticket.populate("raisedBy", "name email avatar role");

    return res.status(201).json({ success: true, ticket });
  } catch (error) {
    console.error("Create ticket error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Unable to raise this ticket." });
  }
});

// ── Reply to a ticket ─────────────────────────────────────────────────────────
router.post("/:id/replies", async (req, res) => {
  try {
    const { ticket, error } = await loadTicketForUser(req, req.params.id);
    if (error) {
      return res.status(error.status).json({ success: false, message: error.message });
    }

    const message = String(req.body.message || "").trim();
    if (!message) {
      return res
        .status(400)
        .json({ success: false, message: "Write a reply before sending." });
    }

    if (message.length > 2000) {
      return res
        .status(400)
        .json({ success: false, message: "Replies are limited to 2000 characters." });
    }

    if (ticket.status === "closed") {
      return res.status(400).json({
        success: false,
        message: "This ticket is closed. Raise a new ticket to continue.",
      });
    }

    const author = await User.findById(req.userId).select("name");
    const isStaff = isStaffRequest(req);

    ticket.replies.push({
      author: req.userId,
      authorName: author?.name || "Member",
      isStaff,
      message,
    });

    // A staff reply moves a fresh ticket into the active queue.
    if (isStaff && ticket.status === "open") {
      ticket.status = "in-progress";
    }

    await ticket.save();

    return res.status(201).json({ success: true, ticket });
  } catch (error) {
    console.error("Reply to ticket error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Unable to post your reply." });
  }
});

// ── Change status (staff only) ────────────────────────────────────────────────
router.patch("/:id/status", requireRole("manager"), async (req, res) => {
  try {
    const { ticket, error } = await loadTicketForUser(req, req.params.id);
    if (error) {
      return res.status(error.status).json({ success: false, message: error.message });
    }

    const status = String(req.body.status || "").trim();
    if (!TICKET_STATUSES.includes(status)) {
      return res
        .status(400)
        .json({ success: false, message: "Choose a valid ticket status." });
    }

    ticket.status = status;
    ticket.resolvedAt =
      status === "resolved" || status === "closed" ? new Date() : null;

    await ticket.save();

    return res.json({ success: true, ticket });
  } catch (error) {
    console.error("Update ticket status error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Unable to update this ticket." });
  }
});

// ── Delete a ticket ───────────────────────────────────────────────────────────
router.delete("/:id", async (req, res) => {
  try {
    const { ticket, isOwner, error } = await loadTicketForUser(req, req.params.id);
    if (error) {
      return res.status(error.status).json({ success: false, message: error.message });
    }

    const isAdmin = req.userRole === "admin";

    if (!isAdmin) {
      if (!isOwner) {
        return res.status(403).json({
          success: false,
          message: "Only administrators can delete another member's ticket.",
        });
      }

      if (ticket.status !== "open") {
        return res.status(400).json({
          success: false,
          message: "Tickets can only be withdrawn while they are still open.",
        });
      }
    }

    const { attachmentUrl } = ticket;
    await ticket.deleteOne();
    removeAttachmentFile(attachmentUrl);

    return res.json({ success: true, message: "Ticket deleted." });
  } catch (error) {
    console.error("Delete ticket error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Unable to delete this ticket." });
  }
});

router.use((error, req, res, next) => {
  if (error) {
    return res
      .status(400)
      .json({ success: false, message: error.message || "Ticket upload failed." });
  }
  return next();
});

module.exports = router;
