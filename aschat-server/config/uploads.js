const path = require("path");

const uploadsRoot = process.env.UPLOADS_DIR
  ? path.resolve(process.env.UPLOADS_DIR)
  : path.join(__dirname, "..", "uploads");

const storiesUploadsDirectory = path.join(uploadsRoot, "stories");
const avatarsUploadsDirectory = path.join(uploadsRoot, "avatars");
const ticketsUploadsDirectory = path.join(uploadsRoot, "tickets");
const verificationUploadsDirectory = path.join(uploadsRoot, "verifications");

module.exports = {
  uploadsRoot,
  storiesUploadsDirectory,
  avatarsUploadsDirectory,
  ticketsUploadsDirectory,
  verificationUploadsDirectory,
};
