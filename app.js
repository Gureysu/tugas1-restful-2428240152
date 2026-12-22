require('dotenv').config();
const mongoose = require('mongoose');
const express = require('express');
const cors = require('cors');

const logger = require('./middlewares/logger');
const { notFoundHandler, errorHandler } = require('./middlewares/errorHandler');

const parawisataRoutes = require('./routes/parawisataRoutes');
const fasilitasRoutes = require('./routes/fasilitasRoutes');
const kategoriRoutes = require('./routes/kategoriRoutes');
const authRoutes = require('./routes/authRoutes');

if (!process.env.JWT_SECRET) {
    console.error('JWT_SECRET belum diisi di .env');
    if (!process.env.VERCEL) {
        process.exit(1);
    }
}

const app = express();
const PORT = process.env.PORT || 3000;

// Koneksi MongoDB (di-cache agar aman untuk serverless Vercel)
let dbPromise = null;

function connectDB() {
    if (mongoose.connection.readyState === 1) {
        return Promise.resolve(mongoose);
    }
    if (!dbPromise || mongoose.connection.readyState === 0) {
        if (!process.env.DB_URI) {
            return Promise.reject(new Error('DB_URI belum diisi di .env'));
        }
        dbPromise = mongoose.connect(process.env.DB_URI)
            .then((conn) => {
                console.log('Terhubung ke MongoDB');
                return conn;
            })
            .catch((err) => {
                dbPromise = null;
                throw err;
            });
    }
    return dbPromise;
}

async function ensureDB(req, res, next) {
    try {
        await connectDB();
        next();
    } catch (err) {
        console.error('Gagal terhubung ke MongoDB:', err.message);
        next(err);
    }
}

// ---------- Middleware global ----------
app.use(logger);
app.use(cors({
    origin: process.env.CORS_ORIGIN,
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
}));
app.use(express.json());

// Express 5: req.body bernilai undefined bila request tidak membawa body JSON
app.use((req, res, next) => {
    req.body ??= {};
    next();
});

// ---------- Route dasar ----------
app.get('/', (req, res) => {
    res.send('Server Express.js berjalan!');
});

// ---------- Route per modul ----------
app.use('/tourist-sport', ensureDB, parawisataRoutes);
app.use('/fasilitas', ensureDB, fasilitasRoutes);
app.use('/kategori', ensureDB, kategoriRoutes);
app.use('/auth', ensureDB, authRoutes);

// ---------- Handler 404 dan error handler (paling bawah) ----------
app.use(notFoundHandler);
app.use(errorHandler);

// Jalankan server lokal hanya saat tidak berada di Vercel
if (!process.env.VERCEL) {
    connectDB()
        .then(() => {
            app.listen(PORT, () => {
                console.log(`Server berjalan di http://localhost:${PORT}`);
            });
        })
        .catch((err) => {
            console.error('Gagal terhubung:', err.message);
            process.exit(1);
        });
}

module.exports = app;