const mongoose = require("mongoose");

const PointSchema = new mongoose.Schema(
  { lat: Number, lng: Number, ts: Number },
  { _id: false }
);

const JourneySchema = new mongoose.Schema(
  {
    localId: { type: String, unique: true, index: true },

    startedAt: { type: Number, required: true },
    endedAt: { type: Number, required: true },
    durationSec: { type: Number, required: true },
    distanceM: { type: Number, required: true },
    note: { type: String, default: null },
    points: { type: [PointSchema], default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Journey", JourneySchema);
