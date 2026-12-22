const app = require('../app');

module.exports = (req, res) => {
    const url = new URL(req.url, 'http://localhost');
    const apiPath = url.searchParams.get('path');

    if (!apiPath) {
        res.status(400).json({ message: 'Path API wajib diisi' });
        return;
    }

    url.searchParams.delete('path');
    req.url = `/${apiPath.replace(/^\/+/, '')}${url.search}`;
    return app(req, res);
};
