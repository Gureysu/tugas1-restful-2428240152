const Kategori = require('../models/kategoriModel');
const Parawisata = require('../models/parawisataModel');
const { errorHttp } = require('../middlewares/errorHandler');

exports.create = async (req, res) => {
    const nama = typeof req.body.nama === 'string' ? req.body.nama.trim() : '';
    if (!nama) throw errorHttp(400, 'nama kategori wajib diisi');
    const kategori = await Kategori.create({ nama });
    res.status(201).json(kategori);
};

exports.getAll = async (req, res) => {
    res.json(await Kategori.find().sort({ nama: 1 }));
};

exports.getById = async (req, res) => {
    const data = await Kategori.findById(req.params.id);
    if (!data) throw errorHttp(404, 'Kategori tidak ditemukan');
    res.json(data);
};

exports.update = async (req, res) => {
    const nama = typeof req.body.nama === 'string' ? req.body.nama.trim() : '';
    if (!nama) throw errorHttp(400, 'nama kategori wajib diisi');

    const lama = await Kategori.findById(req.params.id);
    if (!lama) throw errorHttp(404, 'Kategori tidak ditemukan');
    const namaLama = lama.nama;

    lama.nama = nama;
    await lama.save();

    if (namaLama !== nama) {
        await Parawisata.updateMany({ kategori: namaLama }, { $set: { kategori: nama } });
    }
    res.json(lama);
};

exports.remove = async (req, res) => {
    const kategori = await Kategori.findById(req.params.id);
    if (!kategori) throw errorHttp(404, 'Kategori tidak ditemukan');

    const dipakai = await Parawisata.exists({ kategori: kategori.nama });
    if (dipakai) {
        throw errorHttp(409, 'Kategori tidak dapat dihapus karena masih digunakan oleh destinasi wisata');
    }

    await kategori.deleteOne();
    res.status(204).send();
};
