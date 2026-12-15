const bcrypt = require('bcrypt');

async function sifreTest() {
    const sifre = '123456';

    const hashSifre = await bcrypt.hash(sifre, 12);

    console.log('Orijinal şifre:', sifre);
    console.log('Hashlenmiş şifre:', hashSifre);

    const dogruMu = await bcrypt.compare(sifre, hashSifre);

    console.log('Şifre doğru mu?', dogruMu);
}

sifreTest();