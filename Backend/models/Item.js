const mongoose = require("mongoose");

const ItemSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true },
    url: { type: String, trim: true },
    shortcode: { type: String, trim: true, index: true, unique: true },
    validity: { type: Number },
    shortLink: { type: String, trim: true },
    expiry: { type: Date }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Item", ItemSchema);
