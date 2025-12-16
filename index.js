require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const Journey = require("./src/models/Journey");

const app = express();
app.use(cors());
app.use(express.json({ limit: "10mb" }));

app.get("/", (req, res) => res.send("Stepwise API running"));

/**
 * Upsert by localId:
 * - If localId exists -> update
 * - If not -> create
 */
app.post("/api/journeys", async (req, res) => {
  try {
    const payload = req.body;

    if (
      !payload?.localId ||
      !payload?.startedAt ||
      !payload?.endedAt ||
      payload?.durationSec == null ||
      payload?.distanceM == null
    ) {
      return res.status(400).json({ message: "Invalid payload" });
    }

    const doc = await Journey.findOneAndUpdate(
      { localId: payload.localId },
      { $set: payload },
      { upsert: true, new: true }
    );

    return res.status(201).json(doc);
  } catch (e) {
    // duplicate key (in case unique index is being created / race)
    if (e?.code === 11000) {
      return res.status(409).json({ message: "Duplicate localId" });
    }
    return res.status(500).json({ message: e.message });
  }
});

app.get("/api/journeys", async (req, res) => {
  const items = await Journey.find().sort({ startedAt: -1 }).limit(200);
  res.json(items);
});

app.get("/api/journeys/:id", async (req, res) => {
  const item = await Journey.findById(req.params.id);
  if (!item) return res.status(404).json({ message: "Not found" });
  res.json(item);
});

async function start() {
  await mongoose.connect(process.env.MONGODB_URI, {
    serverSelectionTimeoutMS: 10000,
  });

  const port = process.env.PORT || 5000;
  app.listen(port, () => console.log(`API: http://localhost:${port}`));
}

start().catch((e) => {
  console.error("Startup error:", e.message);
  process.exit(1);
});
