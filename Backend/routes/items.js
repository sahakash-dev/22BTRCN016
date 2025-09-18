const express = require("express");
const router = express.Router();
const Item = require("../models/Item");

// CREATE
router.post("/", async (req, res) => {
  try {
    const { url, validity, shortcode } = req.body;

    if (!url) {
      return res.status(400).json({ message: "url is required" });
    }

    const generateShortcode = () => Math.random().toString(36).slice(2, 8);

    const minutes = Number.isInteger(Number(validity)) && Number(validity) > 0 ? Number(validity) : 30;
    const expiry = new Date(Date.now() + minutes * 60 * 1000);
    const base = req.headers.host ? `${req.protocol}://${req.headers.host}` : `http://localhost:5000`;

    let attempts = 0;
    const maxAttempts = 6;
    let usedShortcode = shortcode || generateShortcode();
    let saved = null;

    while (attempts < maxAttempts) {
      const itemData = {
        url,
        validity: minutes,
        shortcode: usedShortcode,
        shortLink: `${base}/${usedShortcode}`,
        expiry
      };

      try {
        const newItem = new Item(itemData);
        saved = await newItem.save();
        break; 
      } catch (err) {
        //for duplicate route
        if (err && err.code === 11000 && attempts < maxAttempts - 1) {
          attempts += 1;
          usedShortcode = generateShortcode();
          continue;
        }
        console.log(err.message || err);
        return res.status(400).json({ message: err.message || String(err) });
      }
    }

    if (!saved) {
      return res.status(500).json({ message: "Failed to create short URL after multiple attempts" });
    }

    res.status(201).json(saved);
  } catch (err) {
    console.log(err.message || err);
    res.status(400).json({ message: err.message || String(err) });
  }
});

// READ all
router.get("/", async (req, res) => {
  try {
    const items = await Item.find();
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// UPDATE
router.put("/:id", async (req, res) => {
  try {
    const updated = await Item.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});


// DELETE
router.delete("/:id", async (req, res) => {
  try {
    await Item.findByIdAndDelete(req.params.id);
    res.json({ message: "Item deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
