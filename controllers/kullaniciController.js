const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const pool = require('../db');

// Tüm kullanıcıları getir
async function tumKullanicilar(req, res) {
    try {
        const sonuc = await pool.query(
            'SELECT id, isim, yas FROM kullanicilar ORDER BY id'
        );

        res.json(sonuc.rows);

    } catch (error) {
        console.log(error.message);

        res.status(500).json({
            mesaj: 'Kullanıcılar alınamadı.'
        });
    }
}

async function kullaniciGuncelle(req, res) {
    try {
        const id = Number(req.params.id);
        const { isim, yas } = req.body;

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                hata: 'Geçersiz kullanıcı ID.'
            });
        }

        if (typeof isim !== 'string' || isim.trim() === '') {
            return res.status(400).json({
                hata: 'İsim boş bırakılamaz.'
            });
        }

        if (!Number.isInteger(yas) || yas <= 0) {
            return res.status(400).json({
                hata: 'Yaş pozitif bir tam sayı olmalıdır.'
            });
        }

        const sonuc = await pool.query(
            'UPDATE kullanicilar SET isim=$1, yas=$2 WHERE id=$3 RETURNING *',
            [isim.trim(), yas, id]
        );

        if (sonuc.rows.length === 0) {
            return res.status(404).json({
                hata: 'Kullanıcı bulunamadı.'
            });
        }

        res.status(200).json({
            mesaj: 'Kullanıcı güncellendi',
            kullanici: sonuc.rows[0]
        });

    } catch (error) {
        console.error('Güncelleme hatası:', error.message);

        res.status(500).json({
            hata: 'Sunucuda bir hata oluştu.'
        });
    }
}

async function kullaniciSil(req, res) {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                hata: 'Geçersiz kullanıcı ID.'
            });
        }

        const sonuc = await pool.query(
            'DELETE FROM kullanicilar WHERE id=$1 RETURNING *',
            [id]
        );

        if (sonuc.rows.length === 0) {
            return res.status(404).json({
                hata: 'Silinecek kullanıcı bulunamadı.'
            });
        }

        res.status(200).json({
            mesaj: 'Kullanıcı başarıyla silindi.',
            kullanici: sonuc.rows[0]
        });

    } catch (error) {
        console.error('Silme hatası:', error.message);

        res.status(500).json({
            hata: 'Sunucuda bir hata oluştu.'
        });
    }
}

// Yeni kullanıcı ekle
async function kullaniciEkle(req, res) {
    try {
        const { isim, yas } = req.body;

        if (typeof isim !== 'string' || isim.trim() === '') {
            return res.status(400).json({
                hata: 'İsim boş bırakılamaz.'
            });
        }

        if (!Number.isInteger(yas) || yas <= 0) {
            return res.status(400).json({
                hata: 'Yaş pozitif bir sayı olmalıdır.'
            });
        }

        const sonuc = await pool.query(
            'INSERT INTO kullanicilar (isim, yas) VALUES ($1, $2) RETURNING *',
            [isim.trim(), yas]
        );

        res.status(201).json({
            mesaj: 'Kullanıcı başarıyla eklendi.',
            kullanici: sonuc.rows[0]
        });

    } catch (error) {
        console.error('Kullanıcı ekleme hatası:', error.message);

        res.status(500).json({
            hata: 'Sunucuda bir hata oluştu.'
        });
    }
}

async function kullaniciKayit(req, res, next) {
    try {
        const { isim, yas, sifre } = req.body;

        if (typeof isim !== 'string' || isim.trim() === '') {
            return res.status(400).json({
                hata: 'İsim boş bırakılamaz.'
            });
        }

        if (!Number.isInteger(yas) || yas <= 0) {
            return res.status(400).json({
                hata: 'Geçerli bir yaş giriniz.'
            });
        }

        if (typeof sifre !== 'string' || sifre.length < 0) {
            return res.status(400).json({
                hata: 'Şifre en az 8 karakter olmalıdır.'
            });
        }

        const sifreHash = await bcrypt.hash(sifre, 12);

        const sonuc = await pool.query(
            `INSERT INTO kullanicilar (isim, yas, sifre_hash)
            VALUES ($1, $2, $3)
            RETURNING id, isim, yas`,
            [isim.trim(), yas, sifreHash]
        );

        res.status(201).json({
            mesaj: 'Kullanıcı başarıyla kaydedildi.',
            kullanici: sonuc.rows[0]
        });

    } catch (error) {
        next(error);
    }
}


async function kullaniciGiris(req, res, next) {
    try {
        const { isim, sifre } = req.body;

        if (
            typeof isim !== 'string' ||
            isim.trim() === '' ||
            typeof sifre !== 'string' ||
            sifre.length === 0
        ) {
            return res.status(400).json({
                hata: 'İsim ve şifre zorunludur.'
            });
        }

        // Kullanıcıyı veritabanında bul
        const sonuc = await pool.query(
            'SELECT * FROM kullanicilar WHERE isim = $1',
            [isim.trim()]
        );

        if (sonuc.rows.length === 0) {
            return res.status(401).json({
                hata: 'Kullanıcı adı veya şifre hatalı.'
            });
        }

        const kullanici = sonuc.rows[0];

        if (!kullanici.sifre_hash) {
            return res.status(401).json({
                hata: 'Kullanıcı adı veya şifre hatalı.'
            });
        }

        // Şifreyi kontrol et
        const sifreDogru = await bcrypt.compare(
            sifre,
            kullanici.sifre_hash
        );

        if (!sifreDogru) {
            return res.status(401).json({
                hata: 'Kullanıcı adı veya şifre hatalı.'
            });
        }

        const token = jwt.sign(
            { id: kullanici.id },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );

        res.status(200).json({
            mesaj: 'Giriş başarılı.',
            token: token,
            kullanici: {
                id: kullanici.id,
                isim: kullanici.isim,
                yas: kullanici.yas
            }
        });

    } catch (error) {
        next(error);
    }
}


async function profilGetir(req, res, next) {
    try {
        const kullaniciId = req.kullanici.id;

        const sonuc = await pool.query(
            'SELECT id, isim, yas FROM kullanicilar WHERE id = $1',
            [kullaniciId]
        );

        if (sonuc.rows.length === 0) {
            return res.status(404).json({
                hata: 'Kullanıcı bulunamadı.'
            });
        }

        res.status(200).json({
            mesaj: 'Profil bilgileri getirildi.',
            kullanici: sonuc.rows[0]
        });

    } catch (error) {
        next(error);
    }
}



module.exports = {
    tumKullanicilar,
    kullaniciEkle,
    kullaniciGuncelle,
    kullaniciSil,
    kullaniciKayit,
    kullaniciGiris,
    profilGetir
};