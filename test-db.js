const pool = require('./db');

async function kullanicilariGetir() {
    try {
        const sonuc = await pool.query(
            'SELECT * FROM kullanicilar'
        );

        console.log('Kullanıcılar:');
        console.log(sonuc.rows);

    } catch (error) {
        console.log('Hata:', error.message);

    } finally {
        await pool.end();
    }
}

kullanicilariGetir();