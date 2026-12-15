
require('dotenv').config();

const express = require('express');
const app = express();

const PORT = process.env.PORT || 3000;

// Rotalar
const kullaniciRoutes = require('./routes/kullaniciRoutes');
const alarmRoutes = require('./routes/alarmRoutes');
const hatirlaticiRoutes = require('./routes/hatirlaticiRoutes');

// Middleware
const errorMiddleware = require('./middleware/errorMiddleware');

app.use(express.json());

// Kullanıcı API rotaları
app.use('/kullanicilar', kullaniciRoutes);

// Alarm API rotaları
app.use('/alarmlar', alarmRoutes);

app.use('/hatirlaticilar', hatirlaticiRoutes);

// Alarm rotası kontrolü
console.log(
    'Alarm rotası:',
    alarmRoutes.stack.map(route => ({
        method: Object.keys(route.route.methods),
        path: route.route.path
    }))
);

// Test rotası
app.get('/test-alarm', (req, res) => {
    res.json({
        mesaj: 'Alarm test rotası çalışıyor.'
    });
});

// Geçici hata test rotası
app.get('/hata-test', (req, res, next) => {
    const hata = new Error('Bu bir test hatasıdır.');
    hata.statusCode = 500;
    next(hata);
});

// Merkezi hata yönetimi
app.use(errorMiddleware);

// Sunucuyu başlat
app.listen(PORT, '0.0.0.0', () => {
    console.log('Alarm rotası başarıyla yüklendi.');
    console.log(`Sunucu ${PORT} portunda çalışıyor.`);
});
