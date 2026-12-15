
function errorMiddleware(err, req, res, next) {
    console.error('Sunucu hatası:', err.message);

    res.status(err.statusCode || 500).json({
        hata: err.message || 'Sunucuda beklenmeyen bir hata oluştu.'
    });
}

module.exports = errorMiddleware;
