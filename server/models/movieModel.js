const mongoose = require('mongoose');

const movieSchema = new mongoose.Schema({
    id: {
        type: Number,
        required: true,
        unique: true
    },
    title: {
        type: String,
        required: true
    },
    overview: {
        type: String,
        required: true
    },
    poster_path: {
        type: String,
        required: true
    },
    backdrop_path: {
        type: String,
        required: true,
    },

    genres: [
        {
            id: Number,
            name: String
        }
    ],
    casts: [
        {
            name: String,
            profile_path: String,
            role: String
        }
    ],
    release_date: {
        type: String,
        required: true
    },
    original_language: {
        type: String,
        required: true
    },
    tagline: {
        type: String
    },
    vote_average: {
        type: Number
    },
    vote_count: {
        type: Number
    },
    runtime: {
        type: Number,
        required: true
    },
    prices: {
        normal: { type: Number, default: 100 },
        executive: { type: Number, default: 200 },
        premium: { type: Number, default: 300 }
    },
    budget: String, // free text such as "$100M (~₹835 Cr)", or a plain rupee amount
    revenue: String,
    status: String,
    format: String,
    certificate: String,
    trailer: String // YouTube video id
}, { timestamps: true });

module.exports = mongoose.model('movies', movieSchema);
