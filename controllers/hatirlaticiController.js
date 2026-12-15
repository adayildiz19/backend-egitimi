
const pool = require('../db');


// Hatırlatıcı verilerini doğrula
function hatirlaticiVerisiniDogrula({ baslik, tarih, saat }) {

    if (typeof baslik !== 'string' || !baslik.trim()) {
        return 'Başlık boş bırakılamaz.';
    }

    if (baslik.trim().length > 100) {
        return 'Başlık en fazla 100 karakter olabilir.';
    }

    if (typeof tarih !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(tarih)) {
        return 'Tarih YYYY-AA-GG formatında olmalıdır.';
    }

    const [yil, ay, gun] = tarih.split('-').map(Number);
    const kontrolTarihi = new Date(Date.UTC(yil, ay - 1, gun));

    if (
        kontrolTarihi.getUTCFullYear() !== yil ||
        kontrolTarihi.getUTCMonth() !== ay - 1 ||
        kontrolTarihi.getUTCDate() !== gun
    ) {
        return 'Geçerli bir tarih giriniz.';
    }

    if (typeof saat !== 'string' || !/^([01]\d|2[0-3]):([0-5]\d)$/.test(saat)) {
        return 'Saat SS:DD formatında olmalıdır.';
    }

    return null;
}


// Hatırlatıcı oluştur
async function hatirlaticiOlustur(req, res) {
    try {
        const { baslik, aciklama, tarih, saat } = req.body;

        const hataMesaji = hatirlaticiVerisiniDogrula({
            baslik,
            tarih,
            saat
        });

        if (hataMesaji) {
            return res.status(400).json({
                hata: hataMesaji
            });
        }

        const sonuc = await pool.query(
            `INSERT INTO hatirlaticilar
            (kullanici_id, baslik, aciklama, tarih, saat)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *`,
            [
                req.kullanici.id,
                baslik,
                aciklama || null,
                tarih,
                saat
            ]
        );

        res.status(201).json({
            mesaj: 'Hatırlatıcı başarıyla oluşturuldu.',
            hatirlatici: sonuc.rows[0]
        });

    } catch (error) {
        console.error('Hatırlatıcı oluşturma hatası:', error);

        res.status(500).json({
            hata: 'Hatırlatıcı oluşturulamadı.'
        });
    }
}


async function hatirlaticilariGetir(req, res) {
    try {
        const sonuc = await pool.query(
            `SELECT *
             FROM hatirlaticilar
             WHERE kullanici_id = $1
             ORDER BY tarih ASC, saat ASC`,
            [req.kullanici.id]
        );

        res.json({
            mesaj: 'Hatırlatıcılar başarıyla getirildi.',
            hatirlaticilar: sonuc.rows
        });

    } catch (error) {
        console.error('Hatırlatıcı listeleme hatası:', error);

        res.status(500).json({
            hata: 'Hatırlatıcılar getirilemedi.'
        });
    }
}


// Hatırlatıcı güncelle
async function hatirlaticiGuncelle(req, res) {
    try {
        const { baslik, aciklama, tarih, saat } = req.body;
        const { id } = req.params;

        const hataMesaji = hatirlaticiVerisiniDogrula({
            baslik,
            tarih,
            saat
        });

        if (hataMesaji) {
            return res.status(400).json({
                hata: hataMesaji
            });
        }

        const sonuc = await pool.query(
            `UPDATE hatirlaticilar
             SET baslik = $1,
                 aciklama = $2,
                 tarih = $3,
                 saat = $4
             WHERE id = $5 AND kullanici_id = $6
             RETURNING *`,
            [
                baslik,
                aciklama || null,
                tarih,
                saat,
                id,
                req.kullanici.id
            ]
        );

        if (sonuc.rows.length === 0) {
            return res.status(404).json({
                hata: 'Hatırlatıcı bulunamadı.'
            });
        }

        res.json({
            mesaj: 'Hatırlatıcı başarıyla güncellendi.',
            hatirlatici: sonuc.rows[0]
        });

    } catch (error) {
        console.error('Hatırlatıcı güncelleme hatası:', error);

        res.status(500).json({
            hata: 'Hatırlatıcı güncellenemedi.'
        });
    }
}

// Hatırlatıcı sil
async function hatirlaticiSil(req, res) {
    try {
        const { id } = req.params;

        const sonuc = await pool.query(
            `DELETE FROM hatirlaticilar
             WHERE id = $1 AND kullanici_id = $2
             RETURNING *`,
            [id, req.kullanici.id]
        );

        if (sonuc.rows.length === 0) {
            return res.status(404).json({
                hata: 'Hatırlatıcı bulunamadı.'
            });
        }

        res.json({
            mesaj: 'Hatırlatıcı başarıyla silindi.',
            hatirlatici: sonuc.rows[0]
        });

    } catch (error) {
        console.error('Hatırlatıcı silme hatası:', error);

        res.status(500).json({
            hata: 'Hatırlatıcı silinemedi.'
        });
    }
}

// Hatırlatıcı durumunu değiştir
async function hatirlaticiDurumDegistir(req, res) {
    try {
        const { id } = req.params;
        const { aktif } = req.body;

        if (typeof aktif !== 'boolean') {
            return res.status(400).json({
                hata: 'Aktif alanı true veya false olmalıdır.'
            });
        }

        const sonuc = await pool.query(
            `UPDATE hatirlaticilar
             SET aktif = $1
             WHERE id = $2 AND kullanici_id = $3
             RETURNING *`,
            [aktif, id, req.kullanici.id]
        );

        if (sonuc.rows.length === 0) {
            return res.status(404).json({
                hata: 'Hatırlatıcı bulunamadı.'
            });
        }

        res.json({
            mesaj: aktif
                ? 'Hatırlatıcı açıldı.'
                : 'Hatırlatıcı kapatıldı.',
            hatirlatici: sonuc.rows[0]
        });

    } catch (error) {
        console.error('Hatırlatıcı durum değiştirme hatası:', error);

        res.status(500).json({
            hata: 'Hatırlatıcı durumu değiştirilemedi.'
        });
    }
}



async function hatirlaticiKismiGuncelle(req, res) {
    try {
        const { id } = req.params;
        const { baslik, aciklama, tarih, saat } = req.body;

        const alanlar = [];
        const degerler = [];

        // Başlık kontrolü
        if (baslik !== undefined) {
            if (typeof baslik !== 'string' || !baslik.trim()) {
                return res.status(400).json({
                    hata: 'Başlık boş bırakılamaz.'
                });
            }

            if (baslik.trim().length > 100) {
                return res.status(400).json({
                    hata: 'Başlık en fazla 100 karakter olabilir.'
                });
            }

            alanlar.push(`baslik = $${degerler.length + 1}`);
            degerler.push(baslik.trim());
        }

        // Açıklama kontrolü
        if (aciklama !== undefined) {
            if (aciklama !== null && typeof aciklama !== 'string') {
                return res.status(400).json({
                    hata: 'Açıklama metin olmalıdır.'
                });
            }

            alanlar.push(`aciklama = $${degerler.length + 1}`);
            degerler.push(aciklama);
        }

        // Tarih veya saat gönderilmişse mevcut kaydı getir
        if (tarih !== undefined || saat !== undefined) {
            const mevcutSonuc = await pool.query(
                `SELECT tarih, saat
                 FROM hatirlaticilar
                 WHERE id = $1 AND kullanici_id = $2`,
                [id, req.kullanici.id]
            );

            if (mevcutSonuc.rows.length === 0) {
                return res.status(404).json({
                    hata: 'Hatırlatıcı bulunamadı.'
                });
            }

            const mevcut = mevcutSonuc.rows[0];

            const hataMesaji = hatirlaticiVerisiniDogrula({
                baslik: baslik !== undefined ? baslik : 'Kontrol',
                tarih: tarih !== undefined
                    ? tarih
                    : new Date(mevcut.tarih).toISOString().slice(0, 10),
                saat: saat !== undefined
                    ? saat
                    : String(mevcut.saat).slice(0, 5)
            });

            if (hataMesaji) {
                return res.status(400).json({
                    hata: hataMesaji
                });
            }
        }

        // Tarih güncelle
        if (tarih !== undefined) {
            alanlar.push(`tarih = $${degerler.length + 1}`);
            degerler.push(tarih);
        }

        // Saat güncelle
        if (saat !== undefined) {
            alanlar.push(`saat = $${degerler.length + 1}`);
            degerler.push(saat);
        }

        // Hiçbir alan gönderilmediyse
        if (alanlar.length === 0) {
            return res.status(400).json({
                hata: 'Güncellenecek en az bir alan göndermelisiniz.'
            });
        }

        // ID ve kullanıcı ID değerlerini ekle
        degerler.push(id);
        degerler.push(req.kullanici.id);

        // Veritabanında güncelle
        const guncelleme = await pool.query(
            `UPDATE hatirlaticilar
             SET ${alanlar.join(', ')}
             WHERE id = $${degerler.length - 1}
             AND kullanici_id = $${degerler.length}
             RETURNING *`,
            degerler
        );

        if (guncelleme.rows.length === 0) {
            return res.status(404).json({
                hata: 'Hatırlatıcı bulunamadı.'
            });
        }

        res.json({
            mesaj: 'Hatırlatıcı kısmen güncellendi.',
            hatirlatici: guncelleme.rows[0]
        });

    } catch (error) {
        console.error('Hatırlatıcı kısmi güncelleme hatası:', error);

        res.status(500).json({
            hata: 'Hatırlatıcı güncellenemedi.'
        });
    }
}


module.exports = {
    hatirlaticiOlustur,
    hatirlaticilariGetir,
    hatirlaticiGuncelle,
    hatirlaticiSil,
    hatirlaticiDurumDegistir,
    hatirlaticiKismiGuncelle
};