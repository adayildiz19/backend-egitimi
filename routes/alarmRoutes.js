
const express = require('express');
const router = express.Router();

const {
    alarmOlustur,
    alarmlariGetir,
    alarmSil,
    alarmGuncelle,
    alarmKismiGuncelle,
    alarmDurumDegistir
} = require('../controllers/alarmController');

const authMiddleware = require('../middleware/authMiddleware');

// Alarm oluştur
router.post('/', authMiddleware, alarmOlustur);

// Alarmları listele
router.get('/', authMiddleware, alarmlariGetir);

// Alarm sil
router.delete('/:id', authMiddleware, alarmSil);

// Alarm güncelle
router.put('/:id', authMiddleware, alarmGuncelle);

// Alarmın belirli alanlarını güncelle
router.patch('/:id', authMiddleware, alarmKismiGuncelle);

router.patch('/:id/durum', authMiddleware, alarmDurumDegistir);



module.exports = router;
