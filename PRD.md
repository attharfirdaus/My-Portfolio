# PRD: THREAD, portofolio Muhammad Attharsyah Firdaus Sultan

Versi 0.3, 25 Desember 2026. Status: draf untuk ditinjau pemilik.

Dokumen terkait: `DESIGN.md` (tampilan), `design/thread.figcraft` (layar), `CLAUDE.md` (aturan kerja, termasuk git hanya baca).

## 1. Ringkasan

Web portofolio 3D untuk seorang Fullstack Engineer. Tiap proyek tampil sebagai sistem komputer mini yang dihubungkan benang merah. Pengunjung menyambungkan benang, data mengalir, lalu cara kerja sistem itu terlihat.

*Thread* berarti jalur eksekusi di IT dan benang di fashion. "Benang merah" juga berarti gagasan yang menghubungkan semua cerita.

Kesan pertama harus IT. Fashion hanya hadir sebagai material: benang, jahitan, mata ayam, dan label tenun. Tidak ada pakaian, manekin, atau rak di dalam scene.

## 2. Tujuan

| Tujuan | Cara mengukur |
|---|---|
| HR cepat menemukan info penting | 5 orang non-teknis menemukan satu proyek dan CV dalam 30 detik tanpa bantuan |
| Rekruter teknis paham kemampuan pemilik | 3 engineer bisa menyebut alur satu proyek setelah membuka satu scene |
| Interaksi berkesan tetapi tidak membingungkan | Kelima penguji berhasil menyambungkan benang atau membuka proyek tanpa bertanya |
| Isi tetap bisa diakses tanpa 3D | Semua isi terbaca dengan JavaScript 3D dimatikan |

Angka di atas adalah target uji, belum hasil.

## 3. Pengguna

1. **HR atau rekruter.** Waktunya sedikit. Butuh nama, posisi, pengalaman, CV, dan kontak.
2. **Engineering lead.** Ingin tahu apa yang dibangun, dengan apa, dan bagaimana bagian-bagiannya terhubung.
3. **Klien freelance.** Ingin melihat hasil kerja nyata dan cara menghubungi.

## 4. Prinsip

1. **Isi lebih dulu, 3D menyusul.** Teks dan tombol tampil sebelum scene selesai dimuat.
2. **Interaksi tidak pernah menjadi gerbang.** Proyek bisa dibuka tanpa menyambungkan benang.
3. **Satu aksi utama:** menyambungkan benang. Selalu ada tombol yang hasilnya sama dengan drag.
4. **Kamera dikunci.** Pengunjung tidak bisa tersesat.
5. **Jujur.** Animasi data adalah ilustrasi arsitektur, bukan panggilan API sungguhan.

## 5. Peta halaman

| URL | Isi |
|---|---|
| `/` | Nama, ringkasan, scene gabungan, daftar empat proyek |
| `/projects/[slug]` | Scene sistem satu proyek dan panel detail |
| `/experience` | Pendidikan, pengalaman kerja, organisasi, prestasi, kursus |
| `/skills` | Skill beserta proyek tempat dipakai, skill lain, bahasa |
| `/about` | Deskripsi diri dan kontak |
| `/overview` | Semua isi dalam satu halaman panjang yang interaktif, tetap terbaca tanpa 3D |
| `/cv.pdf` | File CV |

Slug: `sayang`, `lms-hphc`, `paud-connect`, `dark-mode`.

Menu di header, di semua halaman: Projects, Experience, Skills, About, One-page view, tema, Download CV.

## 6. Fitur

### F1. Beranda

- Menampilkan nama lengkap, posisi, satu kalimat ringkasan, tombol **Connect the thread**. **Download CV** dan **One-page view** ada di header, di tempat yang sama di semua halaman.
- Scene berisi laptop pemilik dan satu perangkat untuk tiap proyek. Ujung benang dari laptop belum tersambung.
- Daftar empat proyek selalu terlihat sebagai teks dan bisa diklik.

Diterima jika: nama, posisi, CV, dan daftar proyek terbaca serta bisa dipakai saat scene masih dimuat.

### F2. Menyambungkan benang

- Pengunjung menarik ujung benang ke mata ayam terdekat, atau menekan tombol **Connect the thread**.
- Setelah tersambung, cahaya berjalan sepanjang benang dan layar tiap perangkat menyala berurutan.
- Status tersambung bertahan selama sesi browser, jadi tidak perlu diulang saat kembali ke beranda.

Diterima jika: drag dan tombol memberi hasil yang sama, ujung benang menempel jika dilepas dekat mata ayam, dan kembali ke tempat semula jika dilepas jauh.

### F3. Halaman proyek

- Kamera bergerak ke sistem proyek. Panel detail muncul di kanan.
- Tombol lacak, misalnya **Trace an order**, menjalankan satu permintaan dari komponen pertama sampai terakhir.
- Klik komponen di scene atau barisnya di panel menampilkan penjelasan yang sama.
- Panel berisi: nama, peran, tanggal, ringkasan, bagian yang dibangun, tech stack, tumpukan foto, dan link jika ada.
- Foto dokumentasi: **Previous** dan **Next** membalik tumpukan, klik foto membuka tampilan besar. Aturan yang sama berlaku di semua halaman. Keterangan foto sama dengan nama file dari pemilik. Proyek dengan satu foto tidak memakai nomor, **Previous**, dan **Next**. PAUD Connect tidak punya dokumentasi, jadi bagian fotonya tidak ditampilkan.
- Ada tombol ke proyek berikutnya dan **All projects**.

Diterima jika: tiap komponen bisa dipilih dari scene, dari panel, dan dengan keyboard. URL bisa dibagikan langsung.

### F4. Casting

- Filter **Hiring for** dengan pilihan Fullstack, Frontend, Backend. Nilai awal Fullstack, artinya semua bagian menyala.
- Di beranda: proyek yang tidak punya bagian di bidang itu diredupkan. Dark Mode redup untuk Backend.
- Di halaman proyek: Frontend menyorot bagian browser. Backend menyorot server, database, dan layanan.
- Bagian lain diredupkan, tidak disembunyikan. Pilihan terbawa antar halaman.

Pilihan Mobile dan Data/AI ditambahkan setelah masing-masing punya minimal dua proyek.

### F5. Dark mode

- Proyek ini adalah dark mode untuk Learning Center Dibimbing.id. Halamannya berjudul Learning Center Dark Mode dan menautkan `https://learn.dibimbing.id/`. Di daftar dan label, namanya tetap Dark Mode, dengan "Dibimbing.id Learning Center" di bawahnya jika ada tempat.
- Scene proyek Dark Mode berisi sakelar besar. Menekannya menggelapkan seluruh web.
- Sakelar tema tersedia di header, dan di Menu pada layar kecil. Bentuknya sakelar matahari dan bulan, bukan teks. Nilai awal mengikuti pengaturan sistem pengunjung.

Diterima jika: semua halaman terbaca di kedua tema dan pilihan tersimpan.

### F6. Experience

- Garis waktu 2021 sampai 2026 dengan satu lajur untuk tiap jenis: Education, Work experience, Organizations, Achievements and courses.
- Tiap pengalaman adalah seuntai benang. Panjangnya sesuai lama waktunya. Untaian yang belum selesai menerus sampai tepi layar.
- Memilih untaian mewarnainya merah dan membuka detail di bawah: peran, tanggal, kota, hal yang dikerjakan, tombol ke proyek terkait jika ada, dan tumpukan foto.
- Nama dan peran semua pengalaman selalu terlihat sebagai teks, tanpa perlu memilih apa pun.
- Di HP, garis waktu menjadi daftar ke bawah dan semua detail langsung terbuka, dengan satu foto per pengalaman.

Diterima jika: pengunjung menemukan pendidikan, organisasi, dan prestasi tanpa klik di halaman ini, dan semua untaian bisa dipilih dengan keyboard.

### F7. Skills

- Panel port: skill di kiri, proyek atau kelas tempat skill itu dipakai di kanan, dihubungkan benang.
- Memilih satu skill mewarnai benangnya merah dan menebalkan tujuannya.
- Skill tanpa proyek di web ini ditulis sebagai daftar per tingkat di **Other skills**. Bahasa ditulis di bawahnya.
- Tingkat skill mengikuti CV, kecuali dua dari pemilik: Fullstack development (Advanced) dan Front-end development (Expert).
- Tingkat ditulis dengan kata dan ditandai empat lubang yang terisi sesuai tingkatnya, bukan batang persentase.
- Hubungan dari pemilik: Fullstack development ke Sayang, LMS HPHC, dan PAUD Connect. GitHub, HTML, dan CSS ke Sayang, LMS HPHC, PAUD Connect, dan Dark Mode.
- Di HP, panel port menjadi daftar. Tujuan tiap skill ditulis sebagai teks.

Diterima jika: semua skill di CV muncul, dan hubungan skill ke proyek terbaca tanpa melihat warna benang.

### F8. About

- Deskripsi diri dalam satu pengantar dan satu paragraf: fokus studi, pengalaman di Dibimbing.id, PAUD Connect dan Sayang, dan pengalaman mengajar. Semua fakta dari CV.
- Kontak: email, nomor HP, LinkedIn, dan Instagram. Nomor HP bisa ditekan untuk menelepon.
- Foto, nama lengkap, deskripsi diri, dan kontak ada di satu kartu besar yang digantung di benang merah. Foto yang sama dipakai di hero One-page view.
- Tidak ada bagian hobi.

### F9. One-page view

- Satu halaman panjang seperti beranda: hero, Experience, Projects, Skills, Education, Organizations and achievements, Contact. Tiap section punya desain sendiri dan dihubungkan satu benang merah.
- Interaksi: memilih proyek mengganti sistemnya, memilih skill menunjukkan tempat memakainya, dan benang bergerak mengikuti bacaan. Rinciannya di `DESIGN.md` bagian 7 dan 8.
- Hero menampilkan nama, ringkasan, foto pemilik, dan laptop. Benang tercolok ke laptop itu.
- Benang abu-abu di awal dan memerah sepanjang jalurnya mengikuti scroll. Satu section baru mulai memerah setelah section di atasnya selesai, dan warnanya mundur saat halaman digulir ke atas.
- Isi setiap section punya gerak masuk dan keluar, saat digulir ke bawah maupun ke atas.
- Experience menampilkan satu foto per pengalaman, Projects satu tumpukan di proyek yang dipilih.
- Daftar **On this page** di hero melompat ke tiap section. Tautan **Back to top** ada di akhir.
- Semua teks tertulis sebagai HTML dan terbaca sebelum animasi berjalan. Ilustrasi memakai SVG, bukan WebGL.
- Tanpa JavaScript atau saat dicetak: detail keempat proyek tampil semua, berurutan ke bawah, tempat memakai tiap skill ditulis sebagai teks, dan benang tampil dalam kondisi akhir.
- Tetap menjadi tujuan jika WebGL tidak tersedia dan pengunjung memilih **Read without 3D**.

Diterima jika: semua isi CV yang ditampilkan bisa dibaca tanpa klik atau hover kecuali detail proyek yang belum dipilih, semua pilihan bisa dipakai dengan keyboard, dan penguji menemukan pendidikan serta kontak dalam 15 detik.

## 7. Isi proyek

Sumber: CV pemilik. Susunan alur adalah tafsiran dari tech stack di CV dan **perlu dikonfirmasi**.

| Proyek | Peran dan waktu | Alur di scene | Tombol lacak |
|---|---|---|---|
| **Sayang** | Fullstack Engineer Freelance, Jul 2026 sampai Des 2026 | Storefront (Shopify, Liquid) → Midtrans → Ongkir per zona → Email dan domain | Trace an order |
| **LMS HPHC** | Fullstack Developer, Mei 2024 sampai Jun 2024 | Next.js → GraphQL API di Node.js → PostgreSQL | Trace an interview |
| **PAUD Connect** | Fullstack Developer, Agu 2025 sampai Sep 2025 | Next.js → Node.js → MongoDB dan Google Drive API | Trace a student record |
| **Learning Center Dark Mode** | Fullstack Developer, Mar 2024 sampai Mei 2024 | Sakelar → 30 bagian Learning Center | Flip the switch |

Tautan ke situs jadi: Sayang `https://sayang.co.id`, PAUD Connect `https://paudmawar.vercel.app`, Learning Center `https://learn.dibimbing.id/`.

### Isi Experience dan Skills

Semua fakta berasal dari CV, kecuali dua tingkat skill dari pemilik di F7.

| Bagian | Isi |
|---|---|
| Education | Institut Teknologi Bandung (S2, 2026 sampai sekarang), Brawijaya University (S1, 2021 sampai 2025) |
| Work experience | Sayang, Dibimbing.id, Cakrawala University, FILKOM UB |
| Organizations | RAION Community, FEEL-IT 2022 |
| Achievements and courses | Juara 2 RAION Hackjam 2023, React Developer di ID Camp 2023 |

Keputusan pemilik, 25 Desember 2026: Second Goods tidak ditampilkan, nama ditulis lengkap sebagai Muhammad Attharsyah Firdaus Sultan, dan One-page view dibuat interaktif dengan desain berbeda tiap section. Bagian fashion di About dihapus, dan deskripsi diri dibuat singkat. Nomor HP dan Instagram ditampilkan di About. Foto pemilik dipasang di About dan hero One-page view, tidak di beranda 3D. Usulan yang belum dikonfirmasi: juara 2 RAION Hackjam tetap ditulis sebagai prestasi, tanpa nama aplikasinya.

Hubungan skill ke proyek diambil dari tech stack di CV dan **perlu dikonfirmasi**, kecuali yang disebut pemilik di F7.

## 8. Di luar lingkup versi 1

- CMS, blog, login, komentar, analitik pihak ketiga
- Form kontak (cukup `mailto:` dan LinkedIn)
- Kamera bebas, karakter, permainan, suara
- Versi bahasa Indonesia (bahasa web: Inggris, sama seperti CV)
- Simulasi fisika benang. Benang memakai kurva yang dianimasikan.

## 9. Kebutuhan non-fungsional

**Performa** (target, diukur sebelum rilis)
- LCP maksimal 2,5 detik dan CLS maksimal 0,1 di HP kelas menengah.
- Kode 3D dimuat terpisah dan tidak menahan teks.
- Objek dibuat dari bentuk dasar di kode, tanpa file model besar.
- Scene berhenti menggambar saat tidak ada yang bergerak.

**Aksesibilitas**
- Kontras WCAG AA di kedua tema.
- Semua aksi bisa dengan keyboard. `Esc` kembali ke tingkat sebelumnya.
- `prefers-reduced-motion`: kamera berpindah langsung dan benang langsung tersambung.
- Scene punya padanan teks. Pembaca layar memakai daftar dan panel, bukan canvas.

**Kondisi khusus**
- Memuat: teks sudah tampil, area scene menulis apa yang sedang dimuat.
- WebGL gagal: gambar diam scene dan tautan ke `/overview`.
- URL proyek salah: halaman 404 dengan daftar proyek.

**Privasi**
- Nomor HP hanya tampil di halaman About, atas permintaan pemilik. CV yang diunggah tetap versi tanpa nomor HP.

**SEO dan berbagi**
- Setiap halaman punya judul, deskripsi, dan gambar pratinjau sendiri.

## 10. Teknologi

Disetujui pemilik, 25 Desember 2026. Versi pasti ada di `package.json`.

| Kebutuhan | Pilihan | Alasan |
|---|---|---|
| Kerangka | Next.js 16, App Router, `output: 'export'` | Sudah dipakai pemilik; HTML jadi sejak awal; canvas di layout bertahan saat pindah halaman |
| Bahasa | TypeScript 6.0 | `typescript-eslint` belum menerima versi 7 |
| 3D | three.js lewat React Three Fiber 9 | Scene ditulis sebagai komponen React. React ditahan di 19.3 karena batas React Three Fiber |
| Gaya | Tailwind CSS 4 dengan token dari `DESIGN.md` | Sudah dikuasai pemilik. Scene 3D membaca token yang sama |
| State bersama | Zustand | Scene membaca state tanpa render ulang; sudah dibawa React Three Fiber |
| Data proyek | File TypeScript | Empat proyek tidak butuh CMS |
| Animasi | CSS dan loop bawaan React Three Fiber | Tidak perlu pustaka tambahan |
| Gambar | sharp, dijalankan sebelum build | Ekspor statis tidak punya optimasi gambar |
| Uji | `node:test`, Playwright, axe | Fungsi, interaksi di browser, dan aksesibilitas |
| Hosting | Cloudflare Workers Static Assets | Permintaan file statis gratis; web ini juga menyasar klien |

## 11. Tahapan

1. **Prototipe:** satu scene Sayang, sambungkan benang, lacak satu pesanan. Berhenti untuk ditinjau pemilik.
2. **Isi dasar:** `/overview`, data proyek, tema terang dan gelap.
3. **Scene lengkap:** beranda, empat proyek, casting.
4. **Profil dan penyelesaian:** Experience, Skills, About, kondisi khusus, HP, uji pengguna.

Tahap 2 mencakup tata letak semua section `/overview`. Animasinya menyusul di tahap 4.

Tahap 2 tidak dimulai sebelum rasa menyambungkan benang disetujui.

## 12. Yang masih dibutuhkan dari pemilik

- [ ] Konfirmasi alur sistem di bagian 7
- [ ] Konfirmasi hubungan skill ke proyek di halaman Skills
- [ ] Izin menampilkan layar internal Dibimbing.id. Dua foto LMS HPHC memperlihatkannya di latar
- [ ] CV versi tanpa nomor HP, dengan Fullstack development (Advanced) dan Front-End Development (Expert) supaya sama dengan web
- [ ] Proyek data atau AI jika ada, karena CV menyebutnya sebagai fokus
- [ ] Nama domain
