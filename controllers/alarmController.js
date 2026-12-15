
const pool = require('../db');

// Yeni alarm oluştur

async function alarmOlustur(req, res) {
    try {
        const { baslik, saat, tekrar_gunleri } = req.body;

        // Başlık kontrolü
        if (
            typeof baslik !== 'string' ||
            baslik.trim() === ''
        ) {
            return res.status(400).json({
                hata: 'Geçerli bir alarm başlığı giriniz.'
            });
        }

        if (baslik.trim().length > 100) {
            return res.status(400).json({
                hata: 'Alarm başlığı en fazla 100 karakter olabilir.'
            });
        }

        // Saat kontrolü
        const saatDeseni = /^([01]\d|2[0-3]):([0-5]\d)$/;

        if (typeof saat !== 'string' || !saatDeseni.test(saat)) {
            return res.status(400).json({
                hata: 'Saat HH:MM formatında olmalıdır.'
            });
        }

        // Tekrar günleri kontrolü
        const gunler = tekrar_gunleri ?? [];

        if (
            !Array.isArray(gunler) ||
            !gunler.every(gun =>
                Number.isInteger(gun) && gun >= 0 && gun <= 6
            )
        ) {
            return res.status(400).json({
                hata: 'Tekrar günleri 0 ile 6 arasında sayılardan oluşmalıdır.'
            });
        }

        const sonuc = await pool.query(
            `INSERT INTO alarmlar
            (kullanici_id, baslik, saat, tekrar_gunleri)
            VALUES ($1, $2, $3, $4)
            RETURNING *`,
            [
                req.kullanici.id,
                baslik.trim(),
                saat,
                gunler
            ]
        );

        res.status(201).json({
            mesaj: 'Alarm başarıyla oluşturuldu.',
            alarm: sonuc.rows[0]
        });

    } catch (error) {
        console.error('Alarm oluşturma hatası:', error);

        res.status(500).json({
            hata: 'Alarm oluşturulamadı.'
        });
    }
}




async function alarmlariGetir(req, res) {
    try {
        const sonuc = await pool.query(
            `SELECT *
             FROM alarmlar
             WHERE kullanici_id = $1
             ORDER BY saat ASC`,
            [req.kullanici.id]
        );

        res.json({
            mesaj: 'Alarmlar başarıyla getirildi.',
            alarmlar: sonuc.rows
        });

    } catch (error) {
        console.error('Alarm listeleme hatası:', error);

        res.status(500).json({
            hata: 'Alarmlar getirilemedi.'
        });
    }
}


async function alarmSil(req, res) {
    try {
        const { id } = req.params;

        const sonuc = await pool.query(
            `DELETE FROM alarmlar
             WHERE id = $1 AND kullanici_id = $2
             RETURNING *`,
            [id, req.kullanici.id]
        );

        if (sonuc.rows.length === 0) {
            return res.status(404).json({
                hata: 'Alarm bulunamadı.'
            });
        }

        res.json({
            mesaj: 'Alarm başarıyla silindi.',
            alarm: sonuc.rows[0]
        });

    } catch (error) {
        console.error('Alarm silme hatası:', error);

        res.status(500).json({
            hata: 'Alarm silinemedi.'
        });
    }
}


async function alarmGuncelle(req, res) {
    try {
        const { id } = req.params;
        const { baslik, saat, aktif, tekrar_gunleri } = req.body;

        const sonuc = await pool.query(
            `UPDATE alarmlar
             SET baslik = $1,
                 saat = $2,
                 aktif = $3,
                 tekrar_gunleri = $4
             WHERE id = $5 AND kullanici_id = $6
             RETURNING *`,
            [
                baslik,
                saat,
                aktif,
                tekrar_gunleri,
                id,
                req.kullanici.id
            ]
        );

        if (sonuc.rows.length === 0) {
            return res.status(404).json({
                hata: 'Alarm bulunamadı.'
            });
        }

        res.json({
            mesaj: 'Alarm başarıyla güncellendi.',
            alarm: sonuc.rows[0]
        });

    } catch (error) {
        console.error('Alarm güncelleme hatası:', error);

        res.status(500).json({
            hata: 'Alarm güncellenemedi.'
        });
    }
}



async function alarmKismiGuncelle(req, res) {
    try {
        const { id } = req.params;
        const { baslik, saat, aktif, tekrar_gunleri } = req.body;

        const alanlar = [];
        const degerler = [];

        // Başlık kontrolü
        if (baslik !== undefined) {
            if (
                typeof baslik !== 'string' ||
                baslik.trim() === '' ||
                baslik.trim().length > 100
            ) {
                return res.status(400).json({
                    hata: 'Başlık boş olamaz ve en fazla 100 karakter olabilir.'
                });
            }

            alanlar.push(`baslik = $${degerler.length + 1}`);
            degerler.push(baslik.trim());
        }

        // Saat kontrolü
        if (saat !== undefined) {
            const saatDeseni = /^([01]\d|2[0-3]):([0-5]\d)$/;

            if (
                typeof saat !== 'string' ||
                !saatDeseni.test(saat)
            ) {
                return res.status(400).json({
                    hata: 'Saat HH:MM formatında olmalıdır.'
                });
            }

            alanlar.push(`saat = $${degerler.length + 1}`);
            degerler.push(saat);
        }

        // Aktiflik kontrolü
        if (aktif !== undefined) {
            if (typeof aktif !== 'boolean') {
                return res.status(400).json({
                    hata: 'Aktif alanı true veya false olmalıdır.'
                });
            }

            alanlar.push(`aktif = $${degerler.length + 1}`);
            degerler.push(aktif);
        }

        // Tekrar günleri kontrolü
        if (tekrar_gunleri !== undefined) {
            if (
                !Array.isArray(tekrar_gunleri) ||
                !tekrar_gunleri.every(gun =>
                    Number.isInteger(gun) && gun >= 0 && gun <= 6
                )
            ) {
                return res.status(400).json({
                    hata: 'Tekrar günleri 0 ile 6 arasında sayılardan oluşmalıdır.'
                });
            }

            alanlar.push(`tekrar_gunleri = $${degerler.length + 1}`);
            degerler.push(tekrar_gunleri);
        }

        if (alanlar.length === 0) {
            return res.status(400).json({
                hata: 'Güncellenecek en az bir alan göndermelisiniz.'
            });
        }

        degerler.push(id);
        degerler.push(req.kullanici.id);

        const sorgu = `
            UPDATE alarmlar
            SET ${alanlar.join(', ')}
            WHERE id = $${degerler.length - 1}
            AND kullanici_id = $${degerler.length}
            RETURNING *
        `;

        const sonuc = await pool.query(sorgu, degerler);

        if (sonuc.rows.length === 0) {
            return res.status(404).json({
                hata: 'Alarm bulunamadı.'
            });
        }

        res.json({
            mesaj: 'Alarm kısmen güncellendi.',
            alarm: sonuc.rows[0]
        });

    } catch (error) {
        console.error('Alarm kısmi güncelleme hatası:', error);

        res.status(500).json({
            hata: 'Alarm güncellenemedi.'
        });
    }
}



async function alarmDurumDegistir(req, res) {
    try {
        const { id } = req.params;
        const { aktif } = req.body;

        if (typeof aktif !== 'boolean') {
            return res.status(400).json({
                hata: 'Aktif alanı true veya false olmalıdır.'
            });
        }

        const sonuc = await pool.query(
            `UPDATE alarmlar
             SET aktif = $1
             WHERE id = $2 AND kullanici_id = $3
             RETURNING *`,
            [aktif, id, req.kullanici.id]
        );

        if (sonuc.rows.length === 0) {
            return res.status(404).json({
                hata: 'Alarm bulunamadı.'
            });
        }

        res.json({
            mesaj: aktif
                ? 'Alarm açıldı.'
                : 'Alarm kapatıldı.',
            alarm: sonuc.rows[0]
        });

    } catch (error) {
        console.error('Alarm durum değiştirme hatası:', error);

        res.status(500).json({
            hata: 'Alarm durumu değiştirilemedi.'
        });
    }
}



module.exports = {
    alarmOlustur,
    alarmlariGetir,
    alarmSil,
    alarmGuncelle,
    alarmKismiGuncelle,
    alarmDurumDegistir
};