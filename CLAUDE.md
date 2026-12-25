# Aturan proyek My-Portfolio

## Git dan GitHub: hanya baca

Pemilik repo melakukan semua commit, push, dan PR sendiri. Aturan ini berlaku di setiap sesi dan untuk setiap subagent.

**Boleh** (hanya membaca): `git status`, `git log`, `git diff`, `git show`, `git blame`, `git branch --list`, `git remote -v`, `gh pr view`, `gh pr list`, `gh pr diff`, `gh pr checks`, `gh issue view`, `gh issue list`.

**Jangan pernah** menjalankan perintah yang mengubah git atau GitHub, termasuk:

- `git add`, `commit`, `push`, `pull`, `fetch`, `merge`, `rebase`, `cherry-pick`, `revert`, `reset`, `restore`, `checkout`, `switch`, `stash`, `tag`, `clean`, `worktree`
- membuat, mengganti nama, atau menghapus branch, dan mengubah `git config`
- `gh pr create`, `merge`, `close`, `comment`, `review`, `edit`, serta semua `gh` lain yang menulis

Jangan menawarkan commit, push, atau PR. Setelah pekerjaan selesai, cukup sebutkan file yang berubah. Pesan commit boleh ditulis sebagai teks jika diminta, tetapi jangan dijalankan.

## Dokumen yang wajib dibaca

- `PRD.md`: apa yang dibangun dan batasannya. Baca sebelum menambah atau mengubah fitur.
- `DESIGN.md`: warna, tipografi, komponen, gerak. Baca sebelum mengerjakan UI.
- `design/thread.figcraft`: desain layar. Buka dengan FigCraft.

Kalau kode dan dokumen berbeda, tanyakan mana yang benar. Jangan mengubah dokumen diam-diam.

## Konten

- Fakta tentang pemilik (pekerjaan, angka, tanggal) hanya dari CV atau dari jawabannya. Jangan mengarang.
- Data yang belum ada ditulis sebagai placeholder yang jelas, misalnya `[SCREENSHOT]`.
- Nomor HP hanya boleh tampil di halaman About. Jangan menampilkannya di halaman lain atau di CV yang diunggah.
