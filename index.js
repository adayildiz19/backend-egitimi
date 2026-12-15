
const express = require('express');
const app = express();

const PORT = process.env.PORT || 3000;

const kullaniciRoutes = require('./routes/kullaniciRoutes');
const errorMiddleware = require('./middleware/errorMiddleware');

app.use(express.json());

// Kullanıcı API rotaları
app.use('/kullanicilar', kullaniciRoutes);

// Geçici hata test rotası
app.get('/hata-test', (req, res, next) => {
    const hata = new Error('Bu bir test hatasıdır.');
    hata.statusCode = 500;
    next(hata);
});

// Merkezi hata yönetimi
app.use(errorMiddleware);



app.listen(PORT, '0.0.0.0', () => {
    console.log(`Sunucu ${PORT} portunda çalışıyor.`);
});