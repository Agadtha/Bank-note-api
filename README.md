# banknote-auth-model

## Requitment

jalankan pada linkungan .venv ( virtual envirotment python)

```
python3 -m venv .venv
```

selanjutnya aktifkan .venv pytohn

```
source .venv/bin/activate ( LINUX )
.venv\Scripts\activate ( CMD )
.venv\Scripts\Activate.ps1 ( Powershell )
```

install library yang dibutuhkan nantinya dengan satu perintah didalam .venv

```
pip install -r requirements.txt
```

## Menjalankan halaman verifikasi

Aktifkan lingkungan Python dan jalankan perintah berikut dari root repo.

```sh
python app.py
```

Buka [halaman verifikasi lokal](http://localhost:5000/). Form menggunakan
`POST /predict` pada alamat yang sama.

Untuk menguji paket yang akan digunakan saat deployment, jalankan versi Docker.

```sh
docker build -f dockerfile -t bank-note-api .
docker run --rm -p 5000:5000 bank-note-api
```

Di Render, gunakan Web Service dengan runtime Docker, path `./dockerfile`,
variabel `PORT=5000`, dan health check `/health`. URL utama layanan membuka
halaman verifikasi.

## Contoh untuk demo UAS

Dua baris ini diambil dari split uji 20% dengan `random_state=42`. Masukkan
keempat nilai di halaman verifikasi dan cocokkan dengan hasil di tabel.

| Variance | Skewness | Curtosis | Entropy | Hasil |
| --- | --- | --- | --- | --- |
| 2.3718 | 7.4908 | 0.015989 | -1.7414 | Asli |
| -1.4446 | 2.1438 | -0.47241 | -1.6677 | Tidak |
