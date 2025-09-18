const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const loggingMiddleware = require("../logging-middleware/index");
const Item = require("./models/Item");

const app = express();
connectDB();

app.use(cors());
app.use(express.json());
app.use(loggingMiddleware);

// Routes
app.use("/api/items", require("./routes/items"));
app.get("/:shortcode", async (req, res) => {
  try {
    const item = await Item.findOne({ shortcode: req.params.shortcode });
    if (!item) {
      return res.status(404).json({ message: "Shortcode not found" });
    }
    res.redirect(item.url);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = 5000;
app.listen(PORT, () => console.log(`🚀 Backend running on port ${PORT}`));
