const mongoose = require("mongoose");

const workerSchema = new mongoose.Schema({
    name: String,
    skill: String,
    phone: String,
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },
    image: {
        type: String
    },
    location: {
        type: {
            type: String,
            default: "Point"
        },
        coordinates: [Number]
    }
});

// IMPORTANT (Geo index)
workerSchema.index({ location: "2dsphere" });

module.exports = mongoose.model("Worker", workerSchema);