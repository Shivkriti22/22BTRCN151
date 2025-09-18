// const mongoose = require('mongoose');
import mongoose from "mongoose";

const ClickSchema = new mongoose.Schema({
  timestamp: Date,
  referrer: String,
  location: String
});

const ShortUrlSchema = new mongoose.Schema({
  originalUrl: { type: String, required: true },
  shortcode: { type: String, unique: true, required: true },
  expiry: { type: Date, required: true },
  clicks: [ClickSchema]
});

export default mongoose.model("ShortUrl",ShortUrlSchema)
// module.exports = mongoose.model('ShortUrl', ShortUrlSchema);