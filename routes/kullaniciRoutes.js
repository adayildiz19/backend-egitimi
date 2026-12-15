const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const { profilGetir } = require('../controllers/kullaniciController');

const {
    tumKullanicilar,
    kullaniciEkle,
    kullaniciGuncelle,
    kullaniciSil,
    kullaniciKayit,
    kullaniciGiris
} = require('../controllers/kullaniciController');

router.get('/', tumKullanicilar);
router.post('/', kullaniciEkle);
router.put('/:id', kullaniciGuncelle);
router.delete('/:id', kullaniciSil);
router.post('/kayit', kullaniciKayit);
router.post('/giris', kullaniciGiris);
router.get('/profil', authMiddleware, profilGetir);

module.exports = router;