const mongoose = require('mongoose');

const kategoriSchema = new mongoose.Schema({
    nama: {
        type: String,
        required: [true, 'nama kategori wajib diisi'],
        trim: true,
        unique: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Kategori', kategoriSchema);
