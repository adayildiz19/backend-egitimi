
const express = require('express');
const router = express.Router();

const {
    hatirlaticiOlustur,
    hatirlaticilariGetir,
    hatirlaticiGuncelle,
    hatirlaticiSil,
    hatirlaticiDurumDegistir,
    hatirlaticiKismiGuncelle
} = require('../controllers/hatirlaticiController');

const authMiddleware = require('../middleware/authMiddleware');

// Hatırlatıcı oluştur
router.post('/', authMiddleware, hatirlaticiOlustur);

// Hatırlatıcıları listele
router.get('/', authMiddleware, hatirlaticilariGetir);

router.put('/:id', authMiddleware, hatirlaticiGuncelle);

router.delete('/:id', authMiddleware, hatirlaticiSil);

router.patch('/:id/durum', authMiddleware, hatirlaticiDurumDegistir);

router.patch('/:id', authMiddleware, hatirlaticiKismiGuncelle);
module.exports = router;
