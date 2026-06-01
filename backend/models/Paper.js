const mongoose = require("mongoose");

const paperSchema = new mongoose.Schema({
    exam: {
        type: String,
        required: true
    },

    year: {
        type: Number,
        required: true
    },

    pdfUrl: {
        type: String,
        required: true
    }
});

module.exports = mongoose.model("Paper", paperSchema);