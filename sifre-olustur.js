const bcrypt = require('bcrypt');

async function sifreOlustur() {
    const hash = await bcrypt.hash('YeniSifre123', 12);
    console.log(hash);
}

sifreOlustur();