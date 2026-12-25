# DESIGN: THREAD

Versi 0.3. Arah visual untuk `PRD.md`. Layar ada di `design/thread.figcraft`.

**Design Read:** portofolio 3D seorang Fullstack Engineer untuk HR dan engineering lead, dengan gaya perangkat keras matte yang dijahit benang merah.

**Dial: ENERGY 3 / RHYTHM 2 / MOTION 2**

- ENERGY 3: scene besar dan nama besar, karena ini portofolio dan harus diingat.
- RHYTHM 2: kerangka layar tetap, scene di dalamnya berbeda tiap proyek. **Khusus One-page view RHYTHM 3**, karena pemilik meminta desain tiap section berbeda.
- MOTION 2: gerak hanya terjadi sebagai jawaban atas aksi pengunjung, termasuk scroll di One-page view.

## 1. Gagasan inti

**Benang adalah satu-satunya warna.** Semua yang lain netral. Merah selalu berarti salah satu dari tiga hal: data mengalir di sini, untaian ini sedang dipilih, atau tombol ini menggerakkan benang. Benang yang tidak dipilih memakai abu-abu, seperti benang yang belum dicelup.

| Porsi | Isi |
|---|---|
| Bentuk: IT | Browser, server, database, laptop, terminal pembayaran, panel port |
| Material: fashion | Benang pilin, mata ayam logam sebagai port, jalur jahitan di lantai, label tenun sebagai nama komponen |

Dilarang di scene: pakaian, manekin, gantungan, gunting, mesin jahit.

## 2. Warna

| Token | Terang | Gelap | Untuk |
|---|---|---|---|
| `mist` | `#D3DBD5` | `#101815` | Latar halaman dan lantai scene |
| `paper` | `#F1F4F0` | `#1B2621` | Panel dan label |
| `ink` | `#14201B` | `#E6ECE7` | Teks utama, tombol utama |
| `muted` | `#46554D` | `#A2B0A8` | Teks pendukung |
| `line` | `#68766E` | `#6B7A72` | Batas kontrol dan jalur jahitan |
| `thread` | `#C9241A` | `#F0473A` | Benang dan tombol yang menggerakkannya |
| `on-thread` | `#FFFFFF` | `#101815` | Teks di atas `thread` |

Alasan: hijau keabu-abuan dingin adalah lawan warna merah, jadi benang tipis pun langsung terlihat.

Kontras yang sudah dihitung (terang / gelap):

| Pasangan | Terang | Gelap |
|---|---|---|
| `ink` di `mist` | 11,87 | 15,05 |
| `muted` di `mist` | 5,57 | 8,00 |
| `ink` di `paper` | 15,12 | 13,02 |
| `muted` di `paper` | 7,10 | 6,92 |
| `on-thread` di `thread` | 5,60 | 4,87 |

Aturan: `thread` tidak dipakai untuk teks. Di atas `mist` terang kontrasnya hanya 3,96.

Token khusus gambar, tidak dipakai untuk teks atau kontrol: `thread-edge`, `thread-light`, `undyed`, `undyed-edge`, `undyed-light`, `case`, `case-top`, `metal`, `metal-edge`, `hole`. Nilainya ada di koleksi variabel `Color` di FigCraft.

## 3. Tipografi

Satu keluarga huruf: **PT Sans**, lisensi terbuka, tersedia di Google Fonts.

| Peran | Huruf | Ukuran / tinggi baris |
|---|---|---|
| Nama lengkap di beranda dan One-page view | PT Sans Narrow Bold | 104 / 92 desktop, 56 / 50 HP |
| Tahun, IPK, email, dan "2nd" di One-page view | PT Sans Narrow Bold | 104 desktop, 40 sampai 72 HP |
| Judul section di One-page view | PT Sans Narrow Bold | 72 / 72 desktop, 40 / 44 HP |
| Tingkat skill di One-page view | PT Sans Narrow Bold | 32 desktop, 28 di bawah 1280, 24 HP. Nama skill PT Sans 20, 16 di bawah 1280, 18 HP |
| Nama di About | PT Sans Narrow Bold | 64 / 62 mulai lebar 1280, 56 / 54 mulai 1024, 40 / 42 di bawahnya |
| Judul halaman dan proyek | PT Sans Narrow Bold | 56 / 54 desktop, 56 atau 40 di HP |
| Judul detail | PT Sans Narrow Bold | 40 / 42 |
| Judul bagian | PT Sans Narrow Bold | 32 / 36 |
| Nama di header | PT Sans Narrow Bold | 28 / 32 |
| Nama di daftar proyek | PT Sans Narrow Bold | 24 / 28 |
| Pengantar | PT Sans Regular | 20 / 30 |
| Isi | PT Sans Regular | 18 / 27 desktop, 16 / 23 sampai 25 HP |
| Kontrol | PT Sans Bold atau Regular | 16 / 24 |
| Keterangan | PT Sans Regular | 16 / 22 |

Hanya sepuluh ukuran: 16, 18, 20, 24, 28, 32, 40, 56, 72, 104. Ukuran 120 diganti 104 supaya nama lengkap, Muhammad Attharsyah Firdaus Sultan, muat. Tidak ada teks di bawah 16.

Alasan: potongan sempitnya mirip huruf pada label tenun, jadi teks di layar dan label di scene memakai suara yang sama.

Tulisan memakai huruf kapital di awal kalimat. Tidak ada label kapital semua dengan jarak huruf lebar.

## 4. Jarak, sudut, dan elevasi

- Jarak: 4, 8, 12, 16, 24, 32, 48, 72. Tepi halaman 56 di desktop, 40 di tablet, 20 di HP. Isi tombol 12 atas bawah, 24 kiri kanan.
- Sudut: tombol 6. Label tenun 0, karena kain dipotong lurus. Panel desktop 0, karena menempel ke tepi layar. Panel HP 16 di sisi atas, karena bisa digeser.
- Bayangan hanya di bawah objek 3D, sebagai tanda objek berdiri di lantai. Panel dan tombol datar.
- Tidak ada blur, glow, gradien latar, atau pola kotak di latar.

## 5. Bahasa scene 3D

**Kamera:** ortografik, sudut isometrik, dikunci. Hanya bergeser dan mendekat antar tampilan.

**Cahaya:** satu cahaya utama dari kiri atas, satu cahaya isi lembut. Tiap objek punya tiga nada yang jelas: atas paling terang, kiri sedang, kanan paling gelap.

**Dua material perangkat:**
- *Shell*: plastik matte terang untuk hal yang dilihat pengguna, yaitu browser dan laptop.
- *Casing*: logam gelap matte untuk hal di belakang layar, yaitu server, database, dan layanan.

Alasan: pengunjung bisa membedakan frontend dan backend dari warnanya, tanpa membaca.

**Perangkat:**

| Objek | Mewakili | Ciri |
|---|---|---|
| Laptop | Pemilik portofolio | Tempat benang berasal |
| Lempeng browser | Frontend | Layar berdiri tebal, isinya beda tiap proyek |
| Kotak berlapis | Server atau API | Celah horizontal, satu lampu status |
| Silinder bertumpuk | Database | Tiga cakram |
| Terminal kartu | Midtrans | Layar kecil dan tombol angka |
| Paket | Ongkir | Kotak dengan lakban |
| Amplop | Email dan domain | Lempeng dengan lipatan |
| Sakelar | Dark mode | Tuas besar |

Semua perangkat kecuali laptop berdiri di alas yang sama: mata ayam di kiri untuk benang masuk, label tenun di tengah, mata ayam di kanan untuk benang keluar.

**Unsur jahit:**
- **Benang:** dua helai yang dipilin, tebal, matte. Lilitannya terlihat dari dekat.
- **Mata ayam:** cincin logam di tiap perangkat. Ini port tempat benang masuk.
- **Jahitan:** garis putus-putus di lantai. Menunjukkan jalur data sebelum benang tersambung.
- **Label tenun:** kain kecil di alas perangkat. Di beranda berisi nama proyek, di halaman proyek berisi nomor urut dan nama teknologi.

**Kondisi perangkat:**

| Kondisi | Tampilan |
|---|---|
| Belum tersambung | Layar gelap, lampu mati, jalur hanya jahitan |
| Tersambung | Layar menyala, benang terpasang |
| Dilewati data | Bagian terang bergerak sepanjang benang |
| Dipilih | Garis `ink` tebal 3 di lantai mengelilingi perangkat, dan nomornya terisi di panel |
| Diredupkan oleh casting | Opasitas 35 persen, tetap bisa diklik |

Kondisi tidak pernah dibedakan hanya dengan warna: layar, benang, dan teks ikut berubah.

**Benang di halaman datar:**
- **Untaian (Experience):** satu untaian untuk satu pengalaman, bersimpul di awal dan akhir. Panjangnya sesuai skala waktu.
- **Panel port (Skills):** dua panel casing dengan mata ayam, dihubungkan benang tipis. Benang yang dipilih lebih tebal dan merah.
- Yang dipilih selalu punya tanda kedua selain warna: nama bergaris bawah, ukuran benang lebih tebal, atau baris terisi `ink`.
- Label tenun juga dipakai untuk prestasi dan kursus. Label tidak bisa diklik, jadi sudutnya 0 dan ujungnya dijahit supaya tidak tampak seperti tombol.

## 6. Komponen

**Ikon tab:** huruf MA `#14201b` di kotak `#d3dbd5` bersudut 14 dari 64, tanpa benang. Warnanya sama di kedua tema. File: `app/icon.svg` dan `app/favicon.ico`. Saat pengembangan, web ini memakai port 3210 miliknya sendiri, karena Safari mengingat ikon per alamat dan menampilkan ikon proyek lain yang pernah dibuka di port 3000.

| Komponen | Bentuk | Dipakai untuk |
|---|---|---|
| Tombol utama | Isi `ink`, teks `mist` | Download CV |
| Tombol benang | Isi `thread` | Hanya aksi yang menggerakkan benang, satu per layar |
| Tombol garis | Garis `line`, tanpa isi | Aksi kedua |
| Daftar proyek | Teks di atas satu garis jahitan, yang aktif bergaris tebal | Pindah proyek |
| Hiring for | Tiga pilihan dalam satu grup | Casting |
| Baris komponen | Nomor, nama, satu kalimat | Panel proyek |
| Untaian | Benang, nama, peran | Garis waktu Experience |
| Baris skill | Nama, tingkat di bawahnya, empat lubang di kanan, port. Urut dari tingkat tertinggi, dengan jarak lebih saat tingkat berganti | Skills |
| Empat lubang | Lingkaran 12, garis 2 `ink`. Expert terisi 4, Advanced 3, Intermediate 2, Basic 1. Kata tingkat selalu tertulis di dekatnya | Tingkat skill di halaman Skills |
| Simpul tingkat | Empat mata ayam 22 dengan simpul merah sebanyak tingkatnya. Kata tingkat selalu tertulis di dekatnya | Tingkat skill di One-page view |
| Perangkat tempat | Lima perangkat kecil 128 x 136: Sayang, LMS HPHC, PAUD Connect, Dark Mode, Cakrawala University. Mati, atau menyala dengan kabel ke benang utama | Skills di One-page view |
| Sakelar tema | Trek 72 x 36, garis 2 `ink`, isi `paper`, matahari di kiri dan bulan di kanan. Sisi yang terisi `ink` adalah tema aktif | Header dan Menu |
| Tumpukan foto | Tiga cetakan `paper` bergaris `line` 1, tepi 10, gambar 16:10. Yang di belakang miring 2,2 dan -1,8 derajat. Di bawahnya nomor, keterangan, Previous, dan Next. Foto tegak dipotong di bagian yang berisi orang atau benda utamanya. Kalau hanya ada satu foto: satu cetakan dan keterangan saja | Panel proyek, detail Experience, Projects di One-page view |
| Satu foto | Cetakan yang sama, miring -1,5 derajat dan lurus saat hover. Di desktop One-page view digantung ke benang dari satu sudut | Daftar Experience, Experience di One-page view |
| Tampilan besar | Selalu gelap, satu layar penuh: nama, nomor, Close, foto utuh tanpa dipotong, keterangan, Previous, Next. Panah keyboard membalik foto, `Esc` menutup | Klik pada foto |

Nomor pada baris komponen adalah urutan data berjalan, bukan hiasan.

Sakelar tema adalah satu-satunya bentuk pil di web ini, supaya langsung dikenali sebagai sakelar. Saat hover, garis treknya menebal ke 4. Saat ditekan, isinya bergeser 300 ms.

Kondisi tombol:

| Kondisi | Tampilan |
|---|---|
| Hover | Garis bawah titik-titik seperti jahitan, kursor pointer |
| Ditekan | Garis bawah penuh, tombol turun 2 |
| Fokus keyboard | Garis luar 3 `ink` dengan jarak 3 |
| Nonaktif | Garis putus-putus, teks `muted`, kursor not-allowed |

Target sentuh minimal 44 dengan jarak antar tombol minimal 8.

## 7. Tata letak

**Desktop, 1024 ke atas:** satu layar penuh tanpa scroll halaman. Nama di kiri atas, scene mengisi kanan dan bawah, daftar proyek di tepi bawah. Di halaman proyek, panel 440 menempel di kanan dan bisa di-scroll sendiri.

**Tablet, 640 sampai 1023:** scene di atas, panel di bawah.

**Header di semua ukuran:** tetap di tepi atas saat halaman digulir, latar `mist`, tinggi 72, di HP 56. Setelah judul halaman lewat di bawahnya, header mendapat garis jahitan di tepi bawah. Beranda dan One-page view dibuka dengan nama sebagai judul, jadi di sana nama baru muncul di header setelah judul itu lewat, mulai lebar 640. Tautan ke section dan fokus keyboard selalu berhenti di bawah header.

**HP, di bawah 640:** scene menampilkan satu perangkat. Panel bawah berisi satu proyek dengan tombol sebelumnya dan berikutnya. Tidak ada drag wajib.

**Experience, 1280 ke atas:** garis waktu di atas, detail pengalaman yang dipilih di bawah. Di bawah 1280: daftar ke bawah, semua detail terbuka, untaian yang sedang dibaca berwarna merah.

**Skills di desktop:** panel port di kiri, Other skills dan Languages di kanan. Di HP: daftar biasa.

**About:** satu kartu kertas `paper` selebar maksimal 1240, digantung di benang merah dengan dua mata ayam. Benang melintang selebar layar. Mulai lebar 1280, foto ada di kiri, lalu nama lengkap, deskripsi diri, dan empat kontak di kanan. Dari 768 sampai 1279, kontak pindah ke bawah foto dan teks. Di HP semuanya satu kolom: foto, nama, teks, kontak. Tiap kontak punya label dan garis jahitan di atasnya. Seluruh barisnya bisa diklik, dan garis bawah titik muncul saat hover.

**Kartu foto:** kertas `paper` dengan satu mata ayam di atas, digantung di benang merah seperti label di section Organizations. Foto berasio 4:5 dan tidak pernah ditutupi benang. Di hero, foto lebih besar dari laptop. Lebar kartu 392 di hero dan 320 di hero HP. Di About foto memakai kartu besar di atas, dengan lebar 497 di desktop, 300 di tablet, dan 324 di HP. Teks alt berisi nama lengkap pemilik. Ukuran gambar ditulis di HTML supaya tata letak tidak bergeser.

`/overview` dan semua halaman teks di HP memakai scroll biasa, karena isinya untuk dibaca.

### One-page view

Satu benang merah berjalan dari laptop di atas sampai colokan email di bawah. Di tiap section benang itu punya tugas lain, jadi bentuk section berbeda tetapi halamannya tetap satu.

| Section | Latar | Bentuk | Tugas benang | Fokus |
|---|---|---|---|---|
| Hero | `mist` | Nama dan daftar isi halaman di kiri, laptop kecil di tengah, kartu foto besar di kanan | Keluar dari laptop, lalu menggantung kartu foto | Nama |
| Experience | `mist` | Tahun besar, simpul, peran, lalu poin kerja | Garis waktu | Tahun |
| Projects | Selalu gelap | Empat nama proyek berjajar di atas, satu panggung lebar di bawahnya: sistem 3D di kiri, ringkasan, foto, dan tombol di kanan | Aliran data antar perangkat | Sistem yang dipilih |
| Skills | `paper` | Tabel: satu baris per tingkat, skill dalam tiga kolom dengan ukuran sama. Lima perangkat kecil di kiri | Turun lurus di antara perangkat dan tabel, dan menyambung perangkat tempat skill yang dipilih dipakai | Perangkat yang menyala |
| Education | `mist` | Dua label tenun besar yang tidak sejajar | Jahitan di tepi atas label | IPK 4.00 |
| Organizations and achievements | `paper` | Empat label beda ukuran yang digantung | Tali gantungan | Label "2nd place" |
| Contact | Selalu gelap | Email sangat besar dan perangkat amplop | Garis bawah email, lalu colokan | Alamat email |

- Semua teks sudah terlihat sejak awal. Animasi hanya menggerakkan benang dan label, tidak pernah menyembunyikan isi.
- Projects dan Contact tetap gelap di kedua tema, supaya benang dan perangkat menonjol dan halaman punya dua jeda yang jelas.
- Skill yang dipilih digarisbawahi benang pendek. Perangkat tempat skill itu dipakai menyala, tersambung kabel tipis ke benang utama, dan bertulisan "Used here" atau "Taught here". Namanya menjadi tautan. Kabel hanya ada di kiri benang utama, jadi tidak pernah memotong tabel.
- Skill yang bisa dipilih bergaris bawah titik-titik. Skill tanpa garis bawah hanya teks, karena tempat memakainya belum diketahui. Di tiap baris, skill yang bisa dipilih ditulis lebih dulu.
- Tablet, 640 sampai 1023: Experience, Skills, dan Education menjadi satu kolom. Di Projects, scene memakai lebar penuh, lalu ringkasan dan foto berdampingan di bawahnya. Label organisasi menjadi dua kolom.
- HP: benang lurus di tepi kiri, x 25. Isi mulai di x 56. Nama proyek di Projects menjadi dua kolom. Label organisasi digantung ke samping dari benang itu, dan tempat memakai skill ditulis di bawah tiap skill, tanpa perlu diketuk. Perangkat kecil di Skills hanya ada mulai lebar 1024.
- Tebal benang 12 di desktop dan 7,5 di HP.

**Tautan ke situs luar:** selalu terbuka di tab baru, dan pembaca layar menyebutkannya. Tautan email dan tautan antar halaman tetap di tab yang sama.

**Menu, di bawah 1280:** satu tombol bertulisan Menu yang membuka daftar halaman satu layar penuh. `Esc` atau Close menutupnya. Mulai 1280 semua tautan terlihat di header. Di bawah lebar itu nama lengkap bertabrakan dengan tautan.

## 8. Gerak

| Momen | Durasi | Tujuan |
|---|---|---|
| Benang masuk mata ayam | 400 ms | Memberi kepastian bahwa sambungan berhasil |
| Perangkat menyala berurutan | 120 ms per perangkat | Menunjukkan arah alur |
| Kamera pindah ke proyek | 800 ms | Menjaga orientasi |
| Untaian atau skill dipilih | 300 ms | Menghubungkan pilihan dengan detailnya |
| Lacak permintaan | Maksimal 4 detik | Menjelaskan urutan sistem |
| Hover perangkat | 250 ms, naik sedikit | Menandakan bisa diklik |
| Hover, tekan, dan pilihan pada tombol, tautan, dan baris | 250 ms | Memberi balasan tanpa kedipan |
| Tema berganti | 300 ms, halaman lama memudar ke yang baru | Menghindari kilatan terang dan gelap |
| Pindah halaman | 650 ms, benang merah melintas dan menarik halaman baru dari sisi letak namanya di menu. Kedua halaman tidak bergerak. Antarproyek, tombol kembali di browser, dan browser yang belum mendukung: memudar 300 ms | Menunjukkan arah perpindahan tanpa membuat pusing |
| Menu HP dan tampilan besar dibuka dan ditutup | 250 ms | Menunjukkan keduanya ada di atas halaman |
| Foto dibalik | 450 ms, foto teratas keluar ke kiri lalu masuk ke belakang | Menunjukkan fotonya tidak hilang |

Semua gerak kecil memakai satu kurva: `cubic-bezier(0.22, 1, 0.36, 1)`, cepat di awal dan melambat di akhir. Garis bawah memudar masuk, bukan muncul mendadak.

Khusus One-page view:

| Section | Pemicu di web | Pemicu di prototipe FigCraft | Durasi | Tujuan |
|---|---|---|---|---|
| Hero | Halaman terbuka: benang memerah dari laptop dan kartu foto berayun lurus | Sama, setelah 500 ms | 900 ms | Mengenalkan pemilik dan benang sebagai penunjuk jalan |
| Experience | Posisi scroll: tahun masuk dari kiri, teks naik, foto berayun dari mata ayamnya | Kursor masuk section | 500 sampai 900 ms | Mengantar satu pengalaman demi satu |
| Projects | Klik nama proyek | Sama | 400 ms, garis tebal pindah ke nama yang dipilih, sistem dan isinya memudar bergantian | Mengganti sistem tanpa pindah halaman |
| Skills | Klik kata skill | Sama | 300 ms | Menunjukkan tempat skill dipakai |
| Skills | Posisi scroll: baris tabel terulur dari kiri, kabel tiap perangkat memerah saat benang merah sampai di simpulnya | Tidak ada | 900 ms | Menyambung gambar gulungan benang |
| Education | Posisi scroll | Kursor masuk section | 900 ms | Label miring dijahit sampai lurus, dan miring lagi saat ditinggalkan |
| Organizations and achievements | Posisi scroll dan hover label | Hover label | 900 ms, hover 500 ms | Label berayun dari mata ayamnya, 3 derajat saat hover |
| Contact | Benang merah sampai di email | Kursor masuk section | 400 ms | Benang masuk ke colokan email |

Prototipe FigCraft tidak punya pemicu scroll, jadi di sana kursor menggantikannya. Di HP tidak ada hover.

**Benang di One-page view** adalah satu garis dari laptop sampai email. Tiap potongannya mulai dan berakhir tegak lurus di tepi section, pada x yang sama dengan potongan berikutnya. Ujung merahnya berada di 70% tinggi layar, berjalan sepanjang benang, dan mengikuti scroll ke dua arah.

**Masuk dan keluar:** isi masuk saat melewati 80% tinggi layar dari bawah, dan keluar saat lewat di bawah header atau kembali ke bawah garis 80% itu. Yang sedang difokus keyboard selalu tampil. Animasi tidak pernah menahan scroll.

- Klik atau tombol apa pun saat animasi berjalan langsung membawa ke kondisi akhir.
- Tidak ada animasi yang berulang terus.
- `prefers-reduced-motion`: semua perpindahan langsung, tanpa kamera bergerak. One-page view langsung tampil dalam kondisi akhir: benang merah, label lurus, email tersambung.

## 9. Bahasa di layar

- Inggris sederhana, kalimat pendek, kata kerja nyata: "Connect the thread", "Trace an order", "Download CV".
- Dilarang: tanda pisah panjang, "Get started", "Learn more", "seamless", "powerful", dan sejenisnya.
- Angka hanya dari CV.
- Pesan masalah menyebut apa yang terjadi dan langkah berikutnya.

## 10. Layar di FigCraft

| Halaman | Layar |
|---|---|
| Components | Tombol, daftar proyek, baris komponen, header, casting, warna dua tema, sakelar tema, empat lubang, ikon tab |
| Desktop | 01 sampai 04 beranda (lepas, tersambung, gelap, memuat), 05 sampai 08 proyek, 09 sampai 16 Experience, 17 Skills, 18 About, 19 One-page view, 20 casting Backend, 21 tanpa 3D, 22 Experience gelap, 23 Skills gelap, 24 One-page view saat benang tersambung, 25 One-page view gelap |
| Mobile and tablet | M1 beranda, M2 menu, M3 proyek, M4 Experience, M5 Skills, M6 About, M7 One-page view, T1 proyek di tablet |
| Level options | Empat gaya pembeda tingkat yang pernah dibandingkan. Yang dipakai: C, empat lubang |
| About options | Tiga desain About yang pernah dibandingkan. Yang dipakai: B, kartu gantung |
| Projects options | Tiga desain section Projects di One-page view yang pernah dibandingkan. Yang dipakai: B, nama di atas |
| One-page sections | Komponen tiap section One-page view beserta semua kondisinya, untuk desktop dan HP |

Layar proyek di HP baru digambar untuk Sayang (M3) dan menjadi contoh untuk tiga proyek lain. Di prototipe, tombol Open di HP untuk ketiganya membuka layar desktop.

Warna teks dan panel memakai variabel `Color` dengan mode Light dan Dark. Warna objek 3D di gambar hanya acuan; hasil akhirnya mengikuti cahaya scene.

## 11. Uji sebelum selesai

- [ ] Tanpa melihat nama, orang menebak ini portofolio IT, bukan fashion
- [ ] Pendidikan, pengalaman, organisasi, skill, dan prestasi ditemukan dari menu tanpa bertanya
- [ ] Merah hanya ada di benang dan tombol benang
- [ ] Kedua tema terbaca di semua layar
- [ ] Semua aksi selesai hanya dengan keyboard
- [ ] Tidak ada scroll horizontal di lebar 360
- [ ] Di One-page view, penguji bisa menyebut isi tiap section tanpa menyentuh animasinya
