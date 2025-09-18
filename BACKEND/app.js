// const express = require('express');
import express from "express"
import bodyParser from "body-parser";
import mongoose from "mongoose";
import register from "./models/register.js";
import loggingMiddleware from "../LoggingMiddleware/logging.js";

import ShortUrl from "./models/ShortUrl.js";

import { v4 as uuidv4 } from "uuid";

const app = express();
app.use(bodyParser.json());
app.use(loggingMiddleware);

mongoose.connect('mongodb://localhost:27017/urlshortener', {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));

// Utility to generate a shortcode
function generateShortcode() {
  return uuidv4().slice(0, 6); // 6-character shortcode
}

// POST /shorturls - Create short URL
app.post('/shorturls', async (req, res) => {
  try {
    const { url, validity = 30, shortcode } = req.body;
    if (!url) return res.status(400).json({ error: 'URL required' });

    let code = shortcode || generateShortcode();

    // Check if shortcode already exists
    const exists = await ShortUrl.findOne({ shortcode: code });
    if (exists) return res.status(409).json({ error: 'Shortcode already exists' });

    const expiry = new Date(Date.now() + validity * 60 * 1000);
    const newEntry = new ShortUrl({
      originalUrl: url,
      shortcode: code,
      expiry: expiry,
      clicks: []
    });
    await newEntry.save();

    res.status(201).json({
      shortLink: `http://localhost:3000/${code}`,
      expiry: expiry.toISOString()
    });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /:shortcode - Redirect to original URL
app.get('/:shortcode', async (req, res) => {
  try {
    const entry = await ShortUrl.findOne({ shortcode: req.params.shortcode });
    if (!entry) return res.status(404).json({ error: 'Shortcode not found' });

    if (new Date() > entry.expiry) return res.status(410).json({ error: 'Short link expired' });

    // Log the click
    entry.clicks.push({
      timestamp: new Date(),
      referrer: req.get('Referer') || 'direct',
      location: 'unknown' // You can enhance with geo-location here
    });
    await entry.save();

    res.redirect(entry.originalUrl);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// app.post("/register",async(req,res)=>{
//     try {
        
//     } catch (error) {
        
//     }
// })
// GET /shorturls/:shortcode/stats - URL click statistics
app.get('/shorturls/:shortcode/stats', async (req, res) => {
  try {
    const entry = await ShortUrl.findOne({ shortcode: req.params.shortcode });
    if (!entry) return res.status(404).json({ error: 'Shortcode not found' });

    res.json({
      totalClicks: entry.clicks.length,
      originalUrl: entry.originalUrl,
      createdAt: entry._id.getTimestamp(),
      expiry: entry.expiry.toISOString(),
      clicks: entry.clicks
    });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.listen(3000, () => {
  console.log('Server running on http://localhost:3000');
});





app.post('/register', async (req, res) => {
  const {
    email, name, mobileNo, githubUsername,
    rollNo, accessCode
  } = req.body;

  const clientID = uuidv4();
  const clientSecret = uuidv4();

  const newUser = new register({
    email,
    name,
    mobileNo,
    githubUsername,
    rollNo,
    accessCode,
    clientID,
    clientSecret
  });

  await newUser.save();

  res.json({
    email,
    name,
    rollNo,
    accessCode,
    clientID,
    clientSecret
  });
});


app.post('/auth', (req, res) => {
  const {
    email, name, rollNo, accessCode, clientID, clientSecret
  } = req.body;

  const access_token = uuidv4() + '.' + uuidv4() + '.' + uuidv4();
  const expires_in = Math.floor(Date.now() / 1000) + (60 * 60 * 24); // 24 hours from now

  res.status(200).json({
    token_type: "Bearer",
    access_token,
    expires_in
  });
});