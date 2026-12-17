/* Rapor Matematika Dasar per siswa (1 Des 2026; desain disetujui user 30 Nov — RENCANA_RAPOR_MATDAS.md).
   Halaman guru → Perkembangan Siswa → Rekomendasi Semester → kartu "Rapor per siswa":
   pilih kelompok/kelas → daftar siswa + catatan guru (otomatis dari bank kalimat, boleh diganti, DISIMPAN di server)
   → Unduh rapor (.docx): satu lembar Folio 215 × 330 mm per siswa, hemat tinta (biru tua + abu-abu, emas hanya aksen,
   arsir sebagai pembeda), tanpa latar gelap, tanpa peringkat, tanpa kata TKA/UTBK.
   Server: mtd_rapor_data (angka per siswa), mtd_rapor_catatan_simpan, mtd_rapor_atur_simpan (admin);
   hasil tes klaster dari mtd_klaster_rekomendasi (RM, sudah dimuat tab Rekomendasi Semester).
   Batas angka pemilih catatan (hadir/benar/mandiri) TIDAK dicetak di rapor (keputusan user 1 Des).
   1 Des 2026 (keputusan user): rapor TIDAK dicetak massal; siswa melihatnya lewat link rapor.html (NISN + tanggal lahir).
   Guru menekan "Terbitkan untuk siswa": isi rpSusun tiap siswa dibekukan ke server (mtd_rapor_terbitkan) dan
   ditampilkan apa adanya oleh rapor.html. Unduh Word tetap ada sebagai cadangan. */
"use strict";

/* ---------- bank kalimat catatan guru (DISETUJUI user 30 Nov 2026) ---------- */
const RAPOR_BANK = {
  A: ["Luar biasa, Ananda {nama}! Ananda melangkah lebih cepat dari target. Pertahankan semangat dan tetap teliti, ya.",
      "Kemajuan Ananda {nama} semester ini sangat baik. Terus jaga ketekunan ini di semester genap.",
      "Ananda {nama}, kerja keras Ananda terlihat jelas. Hadapi {materi_berikut} dengan semangat yang sama.",
      "Hebat, Ananda {nama}! Ananda sudah melampaui target. Sesekali ulang materi lama agar tetap ingat.",
      "Hasil belajar Ananda {nama} membanggakan. Teruslah penasaran dan berani mencoba soal baru."],
  B: ["Bagus, Ananda {nama}! Ananda berjalan sesuai target. Teruskan latihan rutin agar langkah makin mantap.",
      "Kemajuan Ananda {nama} stabil dan teratur. Sedikit latihan tambahan tiap minggu akan membuat Ananda makin cepat.",
      "Kerja bagus, Ananda {nama}. Ananda sudah sampai di {level_sekarang}; terus semangat menuju level berikutnya.",
      "Ananda {nama} sudah belajar dengan baik semester ini. Pertahankan, dan tambah latihan mandiri di rumah.",
      "Langkah Ananda {nama} sudah tepat. Tetap tekun, hasil yang lebih baik menanti di semester genap."],
  C: ["Ananda {nama}, setiap langkah kecil tetap berarti. Latihan 15 menit tiap hari akan membantu mengejar target.",
      "Jangan menyerah, Ananda {nama}! Ananda pasti bisa jika berlatih sedikit demi sedikit setiap hari.",
      "Saya yakin Ananda {nama} mampu. Mari kita kejar target bersama di semester genap.",
      "Belajar itu perjalanan, Ananda {nama}. Fokus pada satu materi sampai paham, lalu lanjutkan dengan percaya diri.",
      "Kemajuan Ananda {nama} sudah dimulai. Rajin bertanya dan berlatih akan membuat Ananda cepat mencapai target."],
  D: ["Latihan mandiri Ananda {nama} patut dipuji. Kebiasaan baik ini adalah kunci keberhasilan.",
      "Terima kasih sudah rajin berlatih di rumah, Ananda {nama}. Usaha Ananda terlihat dari kemajuan yang dicapai.",
      "Semangat berlatih mandiri Ananda {nama} luar biasa. Teruskan kebiasaan baik ini di semester genap.",
      "Ananda {nama} tidak hanya belajar di kelas, tetapi juga di rumah. Itu sikap pembelajar sejati.",
      "Ketekunan Ananda {nama} berlatih mandiri sangat membanggakan. Terus jaga semangat ini, ya."],
  E: ["Kehadiran di kelas sangat membantu kemajuan Ananda {nama}. Usahakan selalu hadir di semester genap, ya.",
      "Ananda {nama} punya kemampuan yang baik. Hadir lebih rutin akan membuat kemajuan Ananda makin cepat.",
      "Ananda {nama}, setiap pertemuan membawa materi baru. Ayo hadir lebih sering agar tidak tertinggal.",
      "Bila berhalangan hadir, Ananda {nama} bisa mengejar lewat latihan mandiri. Semangat, ya!",
      "Belajar rutin adalah kunci, Ananda {nama}. Ayo usahakan hadir di setiap pertemuan semester genap."],
  F: ["Mengulang {level_ulang} akan membuat dasar Ananda {nama} makin kuat dan langkah berikutnya lebih mudah.",
      "Asesmen menunjukkan {level_ulang} perlu diperkuat. Tidak apa-apa, Ananda {nama}; mengulang adalah bagian dari belajar.",
      "Ananda {nama}, kita perkuat dulu {level_ulang} di awal semester genap, lalu melangkah lebih mantap.",
      "Mengulang bukan mundur, Ananda {nama}. Dengan menguasai {level_ulang}, Ananda akan lebih percaya diri.",
      "Asesmen membantu kita tahu bagian yang perlu diperkuat. Ayo mantapkan {level_ulang} bersama, Ananda {nama}."],
  G: ["Ananda {nama} sudah berusaha keras. Baca soal pelan-pelan dan periksa kembali jawaban sebelum mengirim.",
      "Ketelitian akan membuat hasil Ananda {nama} makin baik. Coba cek ulang setiap langkah hitungan.",
      "Ananda {nama}, manfaatkan Tinjau kesalahanku untuk belajar dari jawaban yang keliru agar makin teliti.",
      "Tidak perlu terburu-buru, Ananda {nama}. Kerjakan dengan tenang; ketepatan lebih penting daripada kecepatan.",
      "Ananda {nama} sudah paham caranya. Sekarang tinggal melatih ketelitian agar jawaban makin tepat."],
};
const RAPOR_KEADAAN = { F: "Asesmen: ada level yang perlu diulang", E: "Kehadiran kurang", C: "Perlu dikejar", G: "Ketelitian",
  A: "Maju cepat", D: "Rajin latihan mandiri", B: "Sesuai target" };
const RAPOR_URUT = ["F", "E", "C", "G", "A", "D", "B"];
const RAPOR_BATAS = { hadir: 70, benar: 60, mandiri: 120 };   // sementara; admin bisa mengubah (tidak dicetak)
const RAPOR_SARAN = {
  F: ["Ulangi level yang ditandai sampai lancar.", "Buka Tinjau kesalahanku tiap selesai berlatih.", "Latihan mandiri 15 menit, 2 kali seminggu."],
  E: ["Usahakan hadir di setiap pertemuan Matdas.", "Bila berhalangan, kejar lewat latihan mandiri.", "Buka Tinjau kesalahanku tiap selesai berlatih."],
  C: ["Latihan mandiri 15 menit, 2 kali seminggu.", "Fokus pada satu materi sampai lancar.", "Bertanya kepada guru bila belum paham."],
  G: ["Baca soal pelan-pelan sampai selesai.", "Periksa ulang jawaban sebelum mengirim.", "Buka Tinjau kesalahanku tiap selesai berlatih."],
  A: ["Pertahankan latihan rutin setiap pekan.", "Sesekali ulang materi lama agar tetap ingat.", "Tetap teliti walau sudah lancar."],
  D: ["Teruskan latihan mandiri setiap pekan.", "Buka Tinjau kesalahanku tiap selesai berlatih.", "Tetap teliti walau sudah lancar."],
  B: ["Latihan mandiri 15 menit setiap pekan.", "Buka Tinjau kesalahanku tiap selesai berlatih.", "Tetap teliti dan jangan terburu-buru."],
};

/* ---------- pembantu teks ---------- */
// "Persiapan TKA"/"Persiapan UTBK" tidak boleh tampil di rapor (keputusan user 30 Nov) → "Materi Gabungan".
const rpMateri = (nm) => /persiapan\s+(tka|utbk)/i.test(nm || "") ? "Materi Gabungan" : String(nm || "").replace(/\s*\(Figural\)/i, "");
const rpMateriKode = (k) => rpMateri(namaTingkat(k));
const rpPanggil = (nama) => { const w = String(nama || "").trim().split(/\s+/)[0] || ""; return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase(); };
const RP_BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
const rpTgl = (iso) => { const d = new Date(String(iso).slice(0, 10) + "T00:00:00"); return isNaN(d) ? "" : `${d.getDate()} ${RP_BULAN[d.getMonth()]} ${d.getFullYear()}`; };
const RP_HARI = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const rpJam = (mnt) => { mnt = Math.round(mnt || 0); return mnt < 60 ? [0, mnt] : [Math.floor(mnt / 60), mnt % 60]; };
const rpJamTeks = (mnt) => { const [j, m] = rpJam(mnt); return j ? `${j} jam${m ? ` ${m} mnt` : ""}` : `${m} mnt`; };
const rpKelasDari = (kel) => (String(kel || "").match(/MD\s*(\d{2})/i) || [])[1] || "";

/* ---------- keadaan siswa & catatan otomatis ---------- */
function rpTes(nisn) { return (RM || []).find((r) => r.nisn === nisn) || null; }

// Patokan target kelas (hanya bila admin sudah mengisi target dan siswa tidak di tahapan khusus).
function rpPatokan(s, atur) {
  const kls = rpKelasDari(s.kelompok), kode = atur && atur.target && atur.target[kls];
  if (!kode || !s.puncak || s.tahapan) return null;
  const urut = (k) => G.tingkat.findIndex((t) => t.kode === k);
  const iT = urut(kode), iP = s.puncak.tamat ? G.tingkat.length : urut(s.puncak.tingkat);
  if (iT < 0 || iP < 0) return null;
  const st = iP >= iT + 2 ? "atas" : iP >= iT ? "sesuai" : "kejar";
  return { st, kelas: kls, target: rpMateriKode(kode) };
}

// 15 Des 2026 (hasil rapat): kehadiran SELURUHNYA dari absensi yang diunggah guru/operator (mtd_hadir_awal:
// pertemuan, hadir, sakit, izin, alpa). Sesi aplikasi hanya untuk grafik menit latihan. Belum diisi → nPert 0.
function rpAngka(s) {
  const P = s.pertemuan || [], aw = s.hadir_awal && s.hadir_awal.pert != null ? s.hadir_awal : null, appHadir = P.filter((p) => p.hadir).length;
  const hadir = aw ? aw.hadir || 0 : 0, nPert = aw ? aw.pert || 0 : 0;
  const kelas = P.reduce((a, p) => a + (p.kelas || 0), 0), mandiri = P.reduce((a, p) => a + (p.mandiri || 0), 0);
  const lewat = (s.jalan || []).reduce((a, m) => a + m.level.filter((l) => l.st === "d").length, 0);
  const n = (s.jawab && s.jawab.n) || 0, benar = (s.jawab && s.jawab.benar) || 0;
  return { hadir, nPert, pHadir: nPert ? Math.round(hadir * 100 / nPert) : null, appHadir, appPert: P.length, awal: aw, kelas, mandiri, lewat, n, benar,
    pBenar: n ? Math.round(benar * 100 / n) : null };
}

// " Tidak hadir: sakit 1, izin 2, tanpa keterangan 1." (hanya yang > 0)
function rpTidakHadirTeks(aw) {
  const b = [["sakit", aw.sakit], ["izin", aw.izin], ["tanpa keterangan", aw.alpa]].filter((x) => x[1] > 0).map((x) => `${x[0]} ${x[1]}`);
  return b.length ? ` Tidak hadir: ${b.join(", ")}.` : "";
}
// Keterangan pendek di kotak Kehadiran (Word & halaman siswa; muat satu baris): "hadir 14/16 · S 1 · I 0 · A 1".
const rpHadirKet = (a) => !a.awal ? "belum diisi" : !a.nPert ? "belum ada pertemuan"
  : `hadir ${a.hadir}/${a.nPert} · S ${a.awal.sakit || 0} · I ${a.awal.izin || 0} · A ${a.awal.alpa || 0}`;

// Urutan umum sebuah posisi (indeks tingkat × 100 + level), untuk membandingkan posisi.
const rpOrd = (t, l) => { const i = G.tingkat.findIndex((x) => x.kode === t); return i < 0 ? null : i * 100 + (+l || 0); };
// Level tes klaster yang belum dikuasai dan SUDAH diulang: posisi sekarang dikembalikan ke level itu atau sebelumnya,
// padahal puncak semester ini sudah melewatinya (hasil Terapkan di Rekomendasi Semester). Keputusan guru "Tetap"
// tidak tersimpan, jadi sebelum Terapkan rapor menulis "Posisi tetap · perlu diperkuat", sesuai posisi sebenarnya.
function rpUlang(s, tes) {
  if (!tes || !tes.ikut || !tes.lemah || !s.posisi || s.posisi.selesai || !s.puncak) return null;
  const L = tes.lemah, oL = rpOrd(L.tingkat, L.level), oP = rpOrd(s.posisi.tingkat, s.posisi.level);
  const oPuncak = s.puncak.tamat ? Infinity : rpOrd(s.puncak.tingkat, s.puncak.level);
  if (oL == null || oP == null || oPuncak == null || !(oP <= oL && oPuncak > oL)) return null;
  return { tingkat: L.tingkat, level: L.level, teks: `${rpMateriKode(L.tingkat)} level ${L.level}`,
    mulai: `${rpMateriKode(s.posisi.tingkat)} level ${s.posisi.level}` };
}
// Siswa yang masih disarankan kembali tetapi posisinya belum dipindah (belum Terapkan).
const rpBelumTerapkan = (s, tes) => !!(tes && tes.ikut && ["kembali", "mulai"].includes(tes.saran) && !rpUlang(s, tes));

function rpKeadaan(s, tes, atur) {
  const b = { ...RAPOR_BATAS, ...((atur && atur.batas) || {}) }, a = rpAngka(s), pt = rpPatokan(s, atur);
  if (rpUlang(s, tes)) return "F";
  if (a.nPert >= 3 && a.pHadir < b.hadir) return "E";
  if (pt && pt.st === "kejar") return "C";
  if (a.n >= 30 && a.pBenar < b.benar) return "G";
  if (pt && pt.st === "atas") return "A";
  if (a.mandiri >= b.mandiri) return "D";
  return "B";
}

function rpIsiKalimat(kode, s, tes) {
  const t = (RAPOR_BANK[kode[0]] || [])[+kode[1] - 1] || "";
  const ul = rpUlang(s, tes) || (tes && tes.lemah ? { teks: `${rpMateriKode(tes.lemah.tingkat)} level ${tes.lemah.level}` } : null);
  const p = s.posisi;
  return t.replace(/\{nama\}/g, rpPanggil(s.nama))
    .replace(/\{level_sekarang\}/g, p ? `${rpMateri(p.nama_tingkat)} level ${p.level}` : "level berikutnya")
    .replace(/\{materi_berikut\}/g, (s.berikut && s.berikut[0]) ? rpMateri(s.berikut[0].nama) : "materi berikutnya")
    .replace(/\{level_ulang\}/g, ul ? ul.teks : "materi yang belum lancar");
}

/* ---------- keadaan halaman ---------- */
const RP = { data: null, siswa: [], auto: {}, pilih: {}, terbit: {}, ulang: {}, cakupan: "kelompok", nilai: "", masa: null };

async function rpPilihan() {
  const sel = $("rp-pilih"); if (!sel) return;
  const lama = sel.value, kelompok = $("rp-cakupan").value === "kelompok";
  $("rp-pilih-label").textContent = kelompok ? "Kelompok Matdas" : "Kelas (rombel)";
  $("rp-unduh-kelas").classList.toggle("hidden", !kelompok);
  $("rp-unduh-semua").classList.toggle("hidden", kelompok || PERAN !== "admin");   // 18 Des 2026: unduh semua rombel sekaligus (operator)
  if (!kelompok && !RM) { try { RM = await rpc("mtd_klaster_rekomendasi", { p_pin: PIN }); } catch (e) { toast(e.message); } }
  if (kelompok) {
    const L = PERAN === "admin"
    // "t:10" di pilihan atas = Semua tingkat 10, bukan kelompok → tidak dipakai di kartu rapor
      ? [...new Set([...$("pil-kelas").options].map((o) => o.value).filter((v) => v && v !== "-" && !v.startsWith("t:")).concat((RM || []).map((r) => r.kelompok)))]
      : (G.kelompok || []).slice();
    L.sort((x, y) => x.localeCompare(y, "id", { numeric: true }));
    sel.innerHTML = L.map((k) => `<option>${esc(k)}</option>`).join("");
    sel.value = L.includes(pilKel()) ? pilKel() : L.includes(lama) ? lama : (L[0] || "");
  } else {
    const L = [...new Set((RM || []).map((r) => r.kelas).filter(Boolean))].sort((x, y) => x.localeCompare(y, "id", { numeric: true }));
    sel.innerHTML = L.length ? L.map((k) => `<option>${esc(k)}</option>`).join("") : '<option value="">Muat Rekomendasi dulu</option>';
    sel.value = L.includes(lama) ? lama : (L[0] || "");
  }
}

async function rpMuat() {
  const nilai = $("rp-pilih").value, cak = $("rp-cakupan").value;
  if (!nilai) return toast("Pilih kelompok atau kelas.");
  $("rp-isi").innerHTML = '<p class="redup">Memuat data rapor…</p>'; rpTombol(false);
  $("rp-ringkas").textContent = (cak === "kelompok" ? "Kelompok " : "Kelas ") + nilai;
  try {
    if (!RM) RM = await rpc("mtd_klaster_rekomendasi", { p_pin: PIN });
    RP.data = await rpc("mtd_rapor_data", { p_pin: PIN, p_kelompok: cak === "kelompok" ? nilai : null, p_kelas: cak === "kelas" ? nilai : null });
  } catch (e) { $("rp-isi").innerHTML = `<p class="pesan buruk">${esc(e.message)}</p>`; return; }
  RP.cakupan = cak; RP.nilai = nilai;
  // 18 Des 2026: per kelas (rombel) urut nama saja, supaya mudah dibagikan wali kelas.
  RP.siswa = (RP.data.siswa || []).slice().sort((a, b) => (cak === "kelas" ? 0 : (a.kelompok || "").localeCompare(b.kelompok || "", "id", { numeric: true })) || a.nama.localeCompare(b.nama, "id"));
  // Variasi kalimat bergiliran menurut urutan siswa di kelompoknya (teman sekelompok tidak sama persis).
  const giliran = {};
  RP.siswa.forEach((s) => {
    const kd = rpKeadaan(s, rpTes(s.nisn), RP.data.atur);
    const kunci = s.kelompok + kd; giliran[kunci] = (giliran[kunci] || 0) + 1;
    RP.auto[s.nisn] = kd + (((giliran[kunci] - 1) % 5) + 1);
    RP.pilih[s.nisn] = s.catatan || null;
  });
  await Promise.all([rpMuatTerbit(), rpMuatMasa(false)]);
  rpGambar(); rpGambarAtur(); rpGambarMasa();
}

const rpKode = (s) => RP.pilih[s.nisn] || RP.auto[s.nisn];
const rpTombol = (on) => ["rp-unduh", "rp-unduh-kelas", "rp-terbit", "rp-tarik"].forEach((id) => { if ($(id)) $(id).disabled = !on; });

/* ---------- terbit untuk siswa (rapor.html) ---------- */
async function rpMuatTerbit() {
  RP.terbit = {}; RP.ulang = {};
  if (!RP.siswa.length) return;
  try { (await rpc("mtd_rapor_terbit_status", { p_pin: PIN, p_nisn: RP.siswa.map((s) => s.nisn) }) || []).forEach((x) => { RP.terbit[x.nisn] = x.terbit; RP.ulang[x.nisn] = x.ulang || 0; }); }
  catch (e) { toast("Status terbit gagal dimuat: " + e.message); }
}
const rpWaktu = (iso) => { const d = new Date(iso); return isNaN(d) ? "" : `${d.getDate()} ${RP_BULAN[d.getMonth()].slice(0, 3)} ${String(d.getHours()).padStart(2, "0")}.${String(d.getMinutes()).padStart(2, "0")}`; };

// Isi rapor yang dibekukan untuk siswa: hasil rpSusun tanpa data mentah, ditampilkan apa adanya oleh rapor.html.
function rpIsiTerbit(s, opsi) {
  const R = rpSusun(s, rpTes(s.nisn), RP.data.atur, opsi), per = RP.data.periode || {};
  return { v: 2,   // v2 (15 Des 2026): kehadiran dari absensi; angka.awal = {pert, hadir, sakit, izin, alpa}; hadirKet
    periode: { kode: per.kode, nama: per.nama || "", dari: per.dari, ta: (per.nama || "").split(" ")[0], smt: /genap/i.test(per.nama || "") ? "Semester Genap" : "Semester Ganjil" },
    tanggal: opsi.tanggal, tempat: opsi.tempat,
    siswa: { nama: s.nama, panggil: rpPanggil(s.nama), nisn: s.nisn, kelas: s.kelas, kelompok: s.kelompok, n_tuntas: s.n_tuntas || 0 },
    angka: R.a, kalimat: R.kalimat, pil: R.pil, ket: R.ket, jalan: R.jalanItem,
    materi: R.materi.map((m) => ({ nama: m.nama, st: m.st, jml: m.jml, level: (m.level || []).map((l) => l.st) })),
    pertemuan: R.P.map((p) => ({ hadir: !!p.hadir, kelas: Math.round(p.kelas || 0), mandiri: Math.round(p.mandiri || 0) })),
    hadirTeks: R.hadirTeks, hadirKet: rpHadirKet(R.a), asesmen: R.asesmen, latih: R.latih, mulai: R.mulai, mulaiKet: R.mulaiKet,
    saran: R.saranSiswa, catatan: R.catatan, guru: R.guruNama };
}

async function rpTerbitkan(tombol) {
  if (!RP.data || !RP.siswa.length) return toast("Pilih kelompok atau kelas lebih dulu.");
  // 16 Des 2026: saat rapor dikunci hanya siswa yang dibuka operator yang diterbitkan ulang (lalu terkunci lagi).
  const kunci = rpMasaSt() === "kunci";
  if (rpMasaSt() === "tutup") return toast("Masa rapor semester ini belum dibuka operator.");
  const L = kunci ? RP.siswa.filter((s) => rpDibuka(s.nisn)) : RP.siswa, belum = L.filter((s) => rpBelumTerapkan(s, rpTes(s.nisn))).length;
  if (!L.length) return toast("Rapor sudah dikunci. Tidak ada siswa yang dibuka operator di daftar ini.");
  const ulang = L.filter((s) => RP.terbit[s.nisn]).length;
  if (kunci && !confirm(`Rapor semester ini DIKUNCI. Terbitkan ulang rapor ${L.length} siswa yang dibuka operator?\n\n`
    + L.map((s) => `• ${s.nama}: ${(rpDibuka(s.nisn) || {}).alasan || ""}`).slice(0, 15).join("\n")
    + "\n\nSesudah diterbitkan ulang, rapor mereka terkunci lagi dan Word-nya bertanda \"Cetak ulang\".")) return;
  if (!kunci && !confirm(`Terbitkan rapor ${L.length} siswa (${RP.cakupan === "kelompok" ? "kelompok" : "kelas"} ${RP.nilai}) agar bisa dilihat siswa lewat link?`
    + (ulang ? `\n\n${ulang} siswa sudah pernah diterbitkan; isinya diganti dengan yang sekarang.` : "")
    + (belum ? `\n\nPerhatian: ${belum} siswa masih disarankan kembali tetapi posisinya belum dipindah (belum Terapkan).` : ""))) return;
  const lama = tombol.textContent; tombol.disabled = true; tombol.textContent = "Menerbitkan…";
  try {
    const opsi = rpOpsi();
    let n = 0;
    for (let i = 0; i < L.length; i += 40) {   // dikirim bertahap supaya permintaan tidak terlalu besar
      const r = await rpc("mtd_rapor_terbitkan", { p_pin: PIN, p_isi: L.slice(i, i + 40).map((s) => ({ nisn: s.nisn, isi: rpIsiTerbit(s, opsi) })) });
      n += (r && r.terbit) || 0;
    }
    await Promise.all([rpMuatTerbit(), rpMuatMasa(false)]); rpGambar(); rpGambarMasa();
    toast(kunci ? `Rapor ${n} siswa diterbitkan ulang dan dikunci lagi.` : `Rapor ${n} siswa diterbitkan. Bagikan link rapor ke siswa.`);
  } catch (e) { console.error(e); toast("Gagal menerbitkan: " + e.message); await Promise.all([rpMuatTerbit(), rpMuatMasa(false)]); rpGambar(); rpGambarMasa(); }
  finally { tombol.textContent = lama; tombol.disabled = !RP.siswa.length; }
}

async function rpTarik(tombol) {
  const kunci = rpMasaSt() === "kunci";
  const L = RP.siswa.filter((s) => RP.terbit[s.nisn] && (!kunci || rpDibuka(s.nisn)));
  if (!L.length) return toast(kunci ? "Rapor sudah dikunci. Tidak ada siswa yang dibuka operator di daftar ini." : "Belum ada rapor yang diterbitkan untuk siswa yang tampil.");
  if (!confirm(`Batalkan terbitan rapor ${L.length} siswa? Siswa tidak bisa melihat rapornya sampai diterbitkan lagi.`)) return;
  tombol.disabled = true;
  try { const r = await rpc("mtd_rapor_tarik", { p_pin: PIN, p_nisn: L.map((s) => s.nisn) }); toast(`Terbitan ${(r && r.ditarik) || 0} rapor dibatalkan.`); }
  catch (e) { toast("Gagal membatalkan: " + e.message); }
  finally { await rpMuatTerbit(); rpGambar(); }
}

function rpGambar() {
  const L = RP.siswa;
  if (!L.length) { $("rp-isi").innerHTML = '<p class="redup">Tidak ada siswa Matdas untuk pilihan ini.</p>'; return; }
  const opsiCatatan = (s) => {
    const auto = RP.auto[s.nisn];
    return `<option value="">Otomatis (${esc(RAPOR_KEADAAN[auto[0]])} ${auto[1]})</option>` + RAPOR_URUT.map((k) =>
      `<optgroup label="${esc(RAPOR_KEADAAN[k])}">${RAPOR_BANK[k].map((t, i) => `<option value="${k}${i + 1}">${k}${i + 1}. ${esc(rpIsiKalimat(k + (i + 1), s, rpTes(s.nisn)).slice(0, 70))}…</option>`).join("")}</optgroup>`).join("");
  };
  const tanpaTes = L.filter((s) => { const t = rpTes(s.nisn); return !t || !t.ikut; }).length;
  const belum = L.filter((s) => rpBelumTerapkan(s, rpTes(s.nisn))).length;
  const nTerbit = L.filter((s) => RP.terbit[s.nisn]).length;
  $("rp-isi").innerHTML = `<p class="kecil redup" style="margin:var(--j2) 0">${L.length} siswa · <b>${nTerbit ? `${nTerbit} sudah diterbitkan` : "belum diterbitkan"}</b> · ${L.filter((s) => RP.pilih[s.nisn]).length} catatan dipilih guru, sisanya otomatis`
    + `${tanpaTes ? ` · <b>${tanpaTes} siswa belum ikut tes klaster</b> (bagian asesmen di rapornya ditulis "belum mengikuti")` : ""}.</p>`
    + (belum ? `<p class="pesan" style="margin:var(--j2) 0">${belum} siswa masih <b>disarankan kembali</b> di Rekomendasi Semester tetapi posisinya belum dipindah. Rapor mereka menulis "Posisi tetap · perlu diperkuat". Bila guru memutuskan siswa mengulang, Terapkan dulu di atas, lalu tekan Muat ulang.</p>` : "")
    + `<div class="gulir"><table class="tabel" id="t-rapor" data-beku="2"><thead><tr><th>No</th><th>Nama</th><th>Kelompok</th><th>Posisi semester genap</th><th>Catatan guru di rapor</th><th>Untuk siswa</th><th></th></tr></thead><tbody>${L.map((s, i) => {
      const kd = rpKode(s);
      return `<tr><td>${i + 1}</td><td><b>${esc(s.nama)}</b><br><span class="kecil redup">${esc(s.kelas)} · ${esc(s.nisn)}</span></td><td>${esc(s.kelompok)}</td>
        <td>${s.posisi ? esc(`${rpMateri(s.posisi.nama_tingkat)} · level ${s.posisi.level}`) : '<span class="redup">belum mulai</span>'}</td>
        <td style="min-width:320px"><select data-rpc="${esc(s.nisn)}" aria-label="Catatan guru ${esc(s.nama)}" style="max-width:100%"${rpTerkunci(s.nisn) ? ' disabled title="Rapor sudah dikunci operator"' : ""}>${opsiCatatan(s)}</select>
          <div class="kecil" style="margin-top:4px">“${esc(rpIsiKalimat(kd, s, rpTes(s.nisn)))}”</div></td>
        <td class="kecil">${RP.terbit[s.nisn] ? `<b>Terbit${RP.ulang[s.nisn] ? " ulang" : ""}</b><br><span class="redup">${esc(rpWaktu(RP.terbit[s.nisn]))}</span>` : '<span class="redup">Belum</span>'}${rpDibuka(s.nisn) ? '<br><span class="lencana emas" title="Dibuka operator untuk diperbaiki">🔓 dibuka</span>' : rpTerkunci(s.nisn) ? '<br><span class="redup">🔒 dikunci</span>' : ""}</td>
        <td><button class="garis kecil" data-rpu="${esc(s.nisn)}" title="Cadangan: unduh rapor Word siswa ini saja">Word</button></td></tr>`;
    }).join("")}</tbody></table></div>`;
  $("t-rapor").querySelectorAll("[data-rpc]").forEach((sel) => {
    sel.value = RP.pilih[sel.dataset.rpc] || "";
    sel.onchange = async () => {
      const n = sel.dataset.rpc, kode = sel.value || null, lama = RP.pilih[n];
      RP.pilih[n] = kode; rpGambar();
      try { await rpc("mtd_rapor_catatan_simpan", { p_pin: PIN, p_pilih: [{ nisn: n, kode }] }); toast(kode ? "Catatan guru tersimpan." : "Catatan kembali otomatis."); }
      catch (e) { RP.pilih[n] = lama; rpGambar(); toast("Gagal menyimpan catatan: " + e.message); }
    };
  });
  $("t-rapor").querySelectorAll("[data-rpu]").forEach((b) => b.onclick = () => rpUnduh(b, RP.siswa.filter((s) => s.nisn === b.dataset.rpu)));
  rpTombol(true); $("rp-tarik").disabled = !nTerbit; rpTombolMasa();
  const nKelas = new Set(L.map((s) => s.kelas)).size;
  $("rp-ringkas").textContent = `${RP.cakupan === "kelompok" ? "Kelompok" : "Kelas"} ${RP.nilai} · ${L.length} siswa` + (RP.cakupan === "kelompok" ? ` dari ${nKelas} kelas` : "");
}

/* ---------- pengaturan rapor: target kelas + batas pemilih catatan ----------
   16 Des 2026 (keputusan user): operator melihat & mengubah semua kelompok; guru hanya MELIHAT pengaturan
   untuk kelompoknya (target kelas kelompoknya saja, isian dimatikan, tanpa tombol Simpan). Server tetap admin saja. */
function rpGambarAtur() {
  const box = $("rp-atur"); if (!box) return;
  box.classList.remove("hidden");
  const admin = PERAN === "admin";
  const kelasSaya = admin ? ["10", "11", "12"]
    : [...new Set((G.kelompok || []).map((k) => (String(k).match(/^MD(\d{2})/) || [])[1]).filter(Boolean))].sort();
  $("rp-atur-judul").innerHTML = admin ? "<b>Pengaturan rapor</b> (operator): target akhir semester &amp; batas pemilih catatan, semua kelompok"
    : "<b>Pengaturan rapor</b> untuk kelompok Anda: hanya dilihat, diubah oleh operator";
  // Pengaturan tersimpan ikut data rapor; sebelum dimuat jangan ditampilkan (Simpan bisa menimpa target dengan kosong).
  if (!RP.data) { $("rp-atur-isi").innerHTML = '<p class="kecil redup">Pilih kelompok atau kelas dulu untuk memuat pengaturan yang tersimpan.</p>'; return; }
  const a = RP.data.atur || {}, t = a.target || {}, b = { ...RAPOR_BATAS, ...(a.batas || {}) };
  const dis = admin ? "" : " disabled";
  const opsi = (k) => `<option value="">— tanpa target —</option>` + G.tingkat.map((x) => `<option value="${esc(x.kode)}" ${t[k] === x.kode ? "selected" : ""}>${esc(x.kode)} · ${esc(rpMateri(x.nama))}</option>`).join("");
  $("rp-atur-isi").innerHTML = `<div class="rp-bagian">
      <h3 class="rp-sub">🎯 Target akhir semester</h3>
      <p>Materi yang diharapkan sudah tuntas di akhir semester. Rapor memakainya untuk patokan "di atas / sesuai target / perlu dikejar" (siswa bertahapan khusus tidak diberi patokan).</p>
      <div class="rp-grid">${kelasSaya.length ? kelasSaya.map((k) => `<label>Kelompok MD${k}<select data-rpt="${k}"${dis}>${opsi(k)}</select></label>`).join("") : '<span class="kecil redup">Anda belum memegang kelompok Matdas.</span>'}</div>
    </div>
    <div class="rp-bagian">
      <h3 class="rp-sub">✍️ Batas pemilih catatan guru</h3>
      <p>Hanya untuk memilih kalimat catatan guru otomatis; angka ini tidak dicetak di rapor.</p>
      <div class="rp-grid">
        <label>Kehadiran dianggap kurang bila di bawah<input type="number" min="0" max="100" id="rp-b-hadir" value="${b.hadir}"${dis}><small>dalam persen (%)</small></label>
        <label>Ketelitian dianggap kurang bila benar di bawah<input type="number" min="0" max="100" id="rp-b-benar" value="${b.benar}"${dis}><small>dalam persen (%)</small></label>
        <label>Rajin latihan mandiri bila paling sedikit<input type="number" min="0" max="10000" id="rp-b-mandiri" value="${b.mandiri}"${dis}><small>dalam menit per semester</small></label>
      </div>
      ${admin ? '<div class="rp-simpan"><button class="utama" id="rp-atur-simpan">Simpan pengaturan rapor</button></div>'
        : '<p class="rp-lihat-saja">ℹ️ Pengaturan ini diatur operator. Hubungi operator bila perlu diubah.</p>'}
    </div>`;
  if (!admin) return;
  $("rp-atur-simpan").onclick = async () => {
    const v = { target: {}, batas: { hadir: +$("rp-b-hadir").value, benar: +$("rp-b-benar").value, mandiri: +$("rp-b-mandiri").value } };
    document.querySelectorAll("[data-rpt]").forEach((s) => { v.target[s.dataset.rpt] = s.value || null; });
    try {
      RP.atur = await rpc("mtd_rapor_atur_simpan", { p_pin: PIN, p_v: v });
      if (RP.data) { RP.data.atur = RP.atur; await rpMuat(); }
      toast("Pengaturan rapor tersimpan.");
    } catch (e) { toast("Gagal menyimpan: " + e.message); }
  };
}

/* ---------- kehadiran semester dari absensi (guru & operator, Excel) ----------
   15 Des 2026 (hasil rapat): kehadiran di rapor SELURUHNYA dari isian ini (bukan dari sesi aplikasi).
   Guru: siswa kelompoknya sendiri; operator: semua siswa Matdas aktif. Server: mtd_hadir_awal_daftar / _simpan. */
const RP_HA_KOLOM = ["No", "NISN", "Nama", "Kelas", "Kelompok Matdas", "Jumlah pertemuan", "Hadir", "Sakit", "Izin", "Alpa"];
function rpGambarHadir() {
  const box = $("rp-hadir"); if (!box) return;
  box.innerHTML = `<h3 class="rp-sub">🗓️ Kehadiran siswa dari absensi</h3>
    <p>Kehadiran di rapor dihitung <b>seluruhnya</b> dari isian ini, untuk ${PERAN === "admin" ? "semua siswa Matdas aktif" : "siswa kelompok Anda"}.</p>
    <div id="rp-ha-ringkas" class="rp-ha-ringkas"><span class="kecil redup">Memuat ringkasan kehadiran…</span></div>
    <ol class="lk-langkah lk-3">
      <li><span><b>Unduh templat</b>Isian yang sudah tersimpan ikut tampil.<br><button class="kecil garis btn-unduh" data-fmt="xlsx" id="rp-ha-unduh" type="button" style="margin-top:8px">Unduh templat (.xlsx)</button></span></li>
      <li><span><b>Isi dari absensi</b>Kolom Jumlah pertemuan, Hadir, Sakit, Izin, dan Alpa semester ini.</span></li>
      <li><span><b>Unggah isian</b>Angka langsung tersimpan untuk rapor.<br><button class="kecil utama" id="rp-ha-pilih" type="button" style="margin-top:8px">Unggah isian (.xlsx)</button></span></li>
    </ol>
    <input type="file" id="rp-ha-file" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" hidden>
    <span class="kecil redup" id="rp-ha-info"></span>
    <ul class="rp-aturan">
      <li>Hadir + Sakit + Izin + Alpa tidak boleh lebih dari Jumlah pertemuan. Sakit/Izin/Alpa yang kosong dianggap 0.</li>
      <li>Baris yang dibiarkan kosong <b>dilewati</b>: isian yang sudah tersimpan tidak berubah. Untuk menghapus isian seorang siswa, tulis <b>hapus</b> di kolom Jumlah pertemuan.</li>
      <li>Sebelum menyimpan, angka yang sudah tersimpan dan akan diganti ditampilkan dulu untuk disetujui.</li>
      <li>Siswa yang belum diisi tertulis "Kehadiran belum diisi" di rapor.</li>
      <li>Rapor yang sudah diterbitkan perlu <b>diterbitkan lagi</b> agar angka baru tampil.</li>
    </ul>`;
  $("rp-ha-unduh").onclick = (ev) => rpHadirAwalTemplat(ev.currentTarget);
  $("rp-ha-pilih").onclick = () => $("rp-ha-file").click();
  $("rp-ha-file").onchange = (ev) => { const f = ev.target.files[0]; ev.target.value = ""; if (f) rpHadirAwalUnggah(f); };
  rpRingkasHadir();
}
// 16 Des 2026 (permintaan user): ringkasan kehadiran yang sudah diunggah, per kelompok Matdas:
// "Sudah mengunggah kehadiran N siswa dari X siswa kelompok", lalu rata-rata Hadir/Sakit/Izin/Alpa
// (persen dari jumlah pertemuan siswa yang sudah diisi). Admin: semua kelompok + baris total.
async function rpRingkasHadir() {
  const box = $("rp-ha-ringkas"); if (!box) return;
  let L;
  try { L = (await rpc("mtd_hadir_awal_daftar", { p_pin: PIN })).siswa || []; }
  catch (e) { box.innerHTML = `<span class="kecil buruk">Ringkasan kehadiran gagal dimuat: ${esc(e.message)}</span>`; return; }
  if (!L.length) { box.innerHTML = '<span class="kecil redup">Belum ada siswa Matdas aktif.</span>'; return; }
  const baris = (judul, S) => {
    const isi = S.filter((s) => s.pert != null), P = isi.reduce((t, s) => t + (s.pert || 0), 0);
    const pr = (k) => P ? Math.round(isi.reduce((t, s) => t + (s[k] || 0), 0) * 1000 / P) / 10 : null;
    const tk = (v) => v == null ? "–" : String(v).replace(".", ",") + "%";
    // Jumlah pertemuan: satu angka bila sama untuk semua siswa, rentang bila berbeda (mis. siswa pindahan).
    const np = isi.map((s) => s.pert || 0), pMin = Math.min(...np), pMax = Math.max(...np);
    const jp = !isi.length ? "–" : pMin === pMax ? String(pMin) : `${pMin}–${pMax}`;
    return `<div class="rp-ha-kel"><div><b>${esc(judul)}</b>: sudah mengunggah kehadiran <b>${isi.length}</b> siswa dari jumlah kelompok <b>${S.length}</b> siswa${isi.length < S.length ? ` <span class="lencana emas">${S.length - isi.length} belum</span>` : ' <span class="lencana baik">lengkap</span>'}</div>
      <div class="rp-ha-rata">Jumlah pertemuan : <b>${jp}</b> &nbsp;-&nbsp; Hadir : <b>${tk(pr("hadir"))}</b> &nbsp;-&nbsp; Sakit : <b>${tk(pr("sakit"))}</b> &nbsp;-&nbsp; Izin : <b>${tk(pr("izin"))}</b> &nbsp;-&nbsp; Alpa : <b>${tk(pr("alpa"))}</b></div></div>`;
  };
  const kel = [...new Set(L.map((s) => s.kelompok))].sort((x, y) => x.localeCompare(y, "id", { numeric: true }));
  box.innerHTML = kel.map((k) => baris("Kelompok " + k, L.filter((s) => s.kelompok === k))).join("")
    + (kel.length > 1 ? baris("Semua kelompok", L) : "")
    + '<div class="kecil redup">Rata-rata = persen dari jumlah pertemuan siswa yang sudah diunggah.</div>';
}
async function rpHadirAwalTemplat(tombol) {
  const lama = tombol.textContent; tombol.disabled = true; tombol.textContent = "Menyiapkan…";
  try {
    const d = await rpc("mtd_hadir_awal_daftar", { p_pin: PIN }), L = d.siswa || [];
    const kosong = (v) => v == null ? "" : v, adaIsi = (s) => s.pert != null;
    // 16 Des 2026 (permintaan user): guru mendapat satu lembar per kelompok Matdas; operator satu lembar semua siswa.
    const kel = [...new Set(L.map((s) => s.kelompok))].sort((x, y) => x.localeCompare(y, "id", { numeric: true }));
    const grup = PERAN === "admin" || !kel.length ? [{ nama: "Kehadiran", judul: "Kehadiran Matdas semester ini (untuk rapor)", S: L }]
      : kel.map((k) => ({ nama: k, judul: `Kehadiran Matdas kelompok ${k} semester ini (untuk rapor)`, S: L.filter((s) => s.kelompok === k) }));
    await unduhBukuXLSX({ namaBerkas: `Kehadiran_Matdas_${tglBerkas()}.xlsx`, judulBuku: "Kehadiran Matdas", lembar: grup.map((g) => ({
      nama: g.nama, judul: g.judul, sub: `Periode ${d.periode}`,
      info: [["Cara isi", "Isi lima kolom terakhir dengan bilangan bulat. Hadir + Sakit + Izin + Alpa tidak boleh lebih dari Jumlah pertemuan; Sakit/Izin/Alpa kosong = 0. Baris kosong dilewati (isian lama tetap); tulis hapus di Jumlah pertemuan untuk menghapus. Jangan ubah kolom NISN."]],
      kolom: [{ t: RP_HA_KOLOM[0], w: 6, rata: "center" }, { t: RP_HA_KOLOM[1], w: 14, rata: "center", fmt: "@" }, { t: RP_HA_KOLOM[2], w: 34 },
        { t: RP_HA_KOLOM[3], w: 10, rata: "center" }, { t: RP_HA_KOLOM[4], w: 12, rata: "center" },
        ...RP_HA_KOLOM.slice(5).map((t) => ({ t, w: t === "Jumlah pertemuan" ? 13 : 9, rata: "center", tebal: true }))],
      baris: g.S.map((s, i) => [i + 1, String(s.nisn), s.nama, s.kelas, s.kelompok, kosong(s.pert), kosong(s.hadir),
        adaIsi(s) ? kosong(s.sakit) : "", adaIsi(s) ? kosong(s.izin) : "", adaIsi(s) ? kosong(s.alpa) : ""]), beku: 0 })) });
    $("rp-ha-info").textContent = `Templat ${L.length} siswa diunduh${grup.length > 1 ? ` (${grup.length} lembar, satu per kelompok)` : ""}; ${L.filter(adaIsi).length} sudah berisi.`;
  } catch (e) { console.error(e); toast("Gagal menyiapkan templat: " + e.message); }
  finally { tombol.disabled = false; tombol.textContent = lama; }
}
async function rpHadirAwalUnggah(berkas) {
  const info = $("rp-ha-info");
  try {
    info.textContent = "Membaca berkas…";
    const ExcelJS = await muatExcelJS(), wb = new ExcelJS.Workbook();
    await wb.xlsx.load(await berkas.arrayBuffer());
    const nilai = (c) => { let v = c && c.value; if (v && typeof v === "object") v = v.result !== undefined ? v.result : v.richText ? v.richText.map((t) => t.text).join("") : v.text !== undefined ? v.text : ""; return v == null ? "" : String(v).trim(); };
    const norm = (t) => t.toLowerCase().replace(/\s+/g, " ");
    // 16 Des 2026: templat guru berisi satu lembar per kelompok → semua lembar yang berkolom NISN/Jumlah pertemuan/Hadir dibaca.
    const lembar = [];
    for (const w of wb.worksheets) {
      for (let r = 1; r <= Math.min(w.rowCount, 40); r++) {
        const row = w.getRow(r), k = {};
        for (let c = 1; c <= Math.max(row.cellCount, 12); c++) { const t = norm(nilai(row.getCell(c))); RP_HA_KOLOM.forEach((h, i) => { if (t === norm(h)) k[i] = c; }); }
        if (k[1] && k[5] && k[6]) { lembar.push({ ws: w, rJudul: r, kol: k }); break; }
      }
    }
    if (!lembar.length) throw new Error("Kolom NISN / Jumlah pertemuan / Hadir tidak ditemukan. Pakai templat terbaru yang diunduh dari sini.");
    const isi = [], salah = [], lihat = new Set(); let lewat = 0;
    const angka = (t) => (t === "" || t === "–" || t === "-") ? null : /^\d+$/.test(t) ? +t : NaN;
    for (const { ws, rJudul, kol } of lembar) {
    const sel = (row, i) => kol[i] ? angka(nilai(row.getCell(kol[i]))) : null;
    const tempat = (r) => lembar.length > 1 ? `lembar ${ws.name} baris ${r}` : `baris ${r}`;
    for (let r = rJudul + 1; r <= ws.rowCount; r++) {
      const row = ws.getRow(r); let nisn = nilai(row.getCell(kol[1])).replace(/\s/g, "");
      if (!/^\d+$/.test(nisn)) continue;   // baris kosong / keterangan di bawah tabel
      if (/^\d{1,9}$/.test(nisn)) nisn = nisn.padStart(10, "0");   // NISN yang berubah jadi angka (nol depan hilang)
      const nama = kol[2] ? nilai(row.getCell(kol[2])) : nisn;
      if (lihat.has(nisn)) { salah.push(`${tempat(r)}: NISN ${nisn} muncul dua kali`); continue; }
      lihat.add(nisn);
      // 16 Des 2026: "hapus" di Jumlah pertemuan = hapus isian siswa ini; baris kosong = dilewati (isian lama tetap).
      if (norm(nilai(row.getCell(kol[5]))) === "hapus") { isi.push({ nisn, pert: null, hadir: null }); continue; }
      const p = sel(row, 5), h = sel(row, 6), s = sel(row, 7), iz = sel(row, 8), al = sel(row, 9);
      if (p == null && h == null && s == null && iz == null && al == null) { lewat++; continue; }
      const tot = (h || 0) + (s || 0) + (iz || 0) + (al || 0);
      if ([p, h, s, iz, al].some((x) => Number.isNaN(x))) salah.push(`${tempat(r)} (${nama}): isi dengan bilangan bulat`);
      else if (p == null) salah.push(`${tempat(r)} (${nama}): Jumlah pertemuan kosong (isi angkanya, atau tulis "hapus" untuk menghapus)`);
      else if (h == null) salah.push(`${tempat(r)} (${nama}): Hadir kosong (isi angkanya)`);
      else if (p != null && p > 200) salah.push(`${tempat(r)} (${nama}): pertemuan ${p} terlalu banyak (maks 200)`);
      else if (p != null && tot > p) salah.push(`${tempat(r)} (${nama}): hadir + sakit + izin + alpa = ${tot}, lebih dari pertemuan ${p}`);
      else isi.push({ nisn, pert: p, hadir: h, sakit: s || 0, izin: iz || 0, alpa: al || 0 });
    }
    }
    if (salah.length) { info.textContent = ""; alert(`Berkas belum bisa disimpan (${salah.length} masalah):\n\n` + salah.slice(0, 15).join("\n") + (salah.length > 15 ? `\n… dan ${salah.length - 15} lagi` : "")); return; }
    if (!isi.length) { info.textContent = lewat ? `Semua ${lewat} baris kosong; tidak ada yang disimpan.` : "Tidak ada baris siswa di berkas."; return; }
    // 16 Des 2026: bandingkan dengan isian di server agar unggahan (mis. operator dengan templat lama) tidak diam-diam
    // menimpa/menghapus isian guru. Hapus untuk siswa yang memang belum berisi tidak dikirim.
    info.textContent = "Memeriksa isian yang sudah ada…";
    const ada = {}; ((await rpc("mtd_hadir_awal_daftar", { p_pin: PIN })).siswa || []).forEach((x) => { ada[x.nisn] = x; });
    const teks = (x) => `hadir ${x.hadir}/${x.pert} · S ${x.sakit || 0} · I ${x.izin || 0} · A ${x.alpa || 0}`;
    const siapa = (n) => ada[n] ? `${ada[n].nama} (${ada[n].kelompok})` : n;
    const kirim = isi.filter((x) => x.pert != null || (ada[x.nisn] && ada[x.nisn].pert != null));
    const baru = [], ganti = [], hapus = [];
    kirim.forEach((x) => {
      const o = ada[x.nisn], punya = o && o.pert != null;
      if (x.pert == null) hapus.push(`${siapa(x.nisn)}: ${teks(o)} → dihapus`);
      else if (!punya) baru.push(x);
      else if (["pert", "hadir", "sakit", "izin", "alpa"].some((k) => (o[k] || 0) !== (x[k] || 0))) ganti.push(`${siapa(x.nisn)}: ${teks(o)} → ${teks(x)}`);
    });
    if (!baru.length && !ganti.length && !hapus.length) { info.textContent = "Tidak ada perubahan: semua angka di berkas sama dengan yang sudah tersimpan."; return; }
    const ubahan = ganti.concat(hapus);
    if (!confirm(`Simpan kehadiran Matdas?\n\n${baru.length} siswa baru diisi, ${ganti.length} siswa angkanya DIGANTI, ${hapus.length} siswa DIHAPUS`
      + `${lewat ? `, ${lewat} baris kosong dilewati (isian lamanya tetap)` : ""}.`
      + (ubahan.length ? `\n\nIsian yang sudah ada dan akan berubah:\n${ubahan.slice(0, 15).join("\n")}${ubahan.length > 15 ? `\n… dan ${ubahan.length - 15} lagi` : ""}` : ""))) { info.textContent = ""; return; }
    info.textContent = "Menyimpan…";
    const r = await rpc("mtd_hadir_awal_simpan", { p_pin: PIN, p_isi: kirim });
    info.textContent = `Tersimpan: ${r.simpan} siswa${r.hapus ? `, ${r.hapus} dihapus` : ""}.`;
    toast("Kehadiran tersimpan. Terbitkan lagi rapor yang sudah diterbitkan.");
    rpRingkasHadir();
    if (RP.data) await rpMuat();
  } catch (e) { console.error(e); info.textContent = ""; toast("Gagal: " + e.message); }
}

/* ---------- gambar kecil (kanvas → PNG) untuk Word ---------- */
// 17 Des 2026 (permintaan user): Word rapor hitam-putih (hemat tinta, cetak cepat). Pembeda tanpa warna:
// hitam penuh / abu-abu muda / kotak bertitik / kotak kosong. Link rapor.html tetap berwarna (tidak memakai berkas ini).
const RPW = { navy: "#000000", tinta: "#000000", tinta2: "#333333", tinta3: "#595959", garis: "#808080", garis2: "#D9D9D9", emas: "#000000", pucat: "#FFFFFF" };
const RP_MM_PX = 96 / 25.4;
function rpKanvas(wmm, hmm, gambar) {
  const k = 12, c = document.createElement("canvas");
  c.width = Math.round(wmm * k); c.height = Math.round(hmm * k);
  const g = c.getContext("2d"); g.scale(k, k); g.textBaseline = "alphabetic"; gambar(g);
  const b64 = c.toDataURL("image/png").split(",")[1], bin = atob(b64), u8 = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
  return { data: u8, w: Math.round(wmm * RP_MM_PX), h: Math.round(hmm * RP_MM_PX) };
}
function rpArsir(g, x, y, w, h) {
  // 17 Des 2026 (user: "tidak perlu ada arsiran"): dulu garis miring; kini abu-abu muda polos (pemanggil memberi bingkai hitam).
  g.fillStyle = "#C8C8C8"; g.fillRect(x, y, w, h);
}
function rpKotakGambar(g, x, y, s, st) {
  if (st === "t") { g.fillStyle = RPW.navy; g.fillRect(x, y, s, s); }
  else if (st === "d") { rpArsir(g, x, y, s, s); g.strokeStyle = RPW.navy; g.lineWidth = 0.25; g.strokeRect(x, y, s, s); }
  else if (st === "s") {   // sedang dikerjakan: kotak bergaris tebal + titik di tengah (dulu emas)
    g.fillStyle = "#fff"; g.fillRect(x, y, s, s); g.strokeStyle = RPW.navy; g.lineWidth = 0.4; g.strokeRect(x + 0.2, y + 0.2, s - 0.4, s - 0.4);
    g.fillStyle = RPW.navy; g.beginPath(); g.arc(x + s / 2, y + s / 2, s * 0.2, 0, Math.PI * 2); g.fill();
  }
  else { g.fillStyle = "#fff"; g.fillRect(x, y, s, s); g.strokeStyle = RPW.tinta3; g.lineWidth = 0.22; g.strokeRect(x + 0.1, y + 0.1, s - 0.2, s - 0.2); }
}
const rpImgKotak = (lv) => { const k = Math.min(3.4, 26 / Math.max(lv.length, 1)), s = k * 0.76;
  return rpKanvas(Math.max(lv.length, 1) * k, s + 0.2, (g) => lv.forEach((l, i) => rpKotakGambar(g, i * k + 0.1, 0.1, s, l.st))); };
const rpImgTanda = (st) => rpKanvas(2.6, 2.6, (g) => rpKotakGambar(g, 0.1, 0.1, 2.4, st));
function rpImgBar(p, rendah, lb = 22) {
  return rpKanvas(lb, 1.8, (g) => {
    g.fillStyle = RPW.garis2; g.fillRect(0, 0.2, lb, 1.4);
    const w = Math.max(0, Math.min(1, p)) * lb;
    if (w > 0) { if (rendah) { rpArsir(g, 0, 0.2, w, 1.4); g.strokeStyle = RPW.navy; g.lineWidth = 0.2; g.strokeRect(0.1, 0.3, w - 0.2, 1.2); } else { g.fillStyle = RPW.navy; g.fillRect(0, 0.2, w, 1.4); } }
  });
}
function rpTeksBungkus(g, teks, maks) {
  const kata = String(teks).split(/\s+/), baris = []; let b = "";
  for (const w of kata) { const c = b ? b + " " + w : w; if (g.measureText(c).width <= maks || !b) b = c; else { baris.push(b); b = w; } }
  if (b) baris.push(b);
  if (baris.length > 2) { baris.length = 2; while (g.measureText(baris[1] + "…").width > maks && baris[1].length > 1) baris[1] = baris[1].slice(0, -1); baris[1] += "…"; }
  return baris;
}
// Garis perjalanan materi: item = { nama, sub, jenis: "selesai" | "kini" | "nanti", label }
function rpImgJalan(items) {
  const W = 188, H = 17, n = Math.max(items.length, 1), kol = W / n, cy = 4.2, r = 3.1;
  return rpKanvas(W, H, (g) => {
    items.forEach((it, i) => {
      const cx = kol * i + kol / 2;
      if (i > 0) {
        const x0 = kol * (i - 1) + kol / 2;
        g.save(); g.strokeStyle = it.jenis === "nanti" ? RPW.tinta3 : RPW.navy; g.lineWidth = it.jenis === "nanti" ? 0.45 : 0.7;
        if (it.jenis === "nanti") g.setLineDash([1.2, 1]);
        g.beginPath(); g.moveTo(x0 + r + 0.6, cy); g.lineTo(cx - r - 0.6, cy); g.stroke(); g.restore();
      }
      g.save();
      if (it.jenis === "selesai") {
        g.fillStyle = RPW.navy; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
        g.strokeStyle = "#fff"; g.lineWidth = 0.7; g.lineCap = "round"; g.lineJoin = "round";
        g.beginPath(); g.moveTo(cx - 1.4, cy + 0.1); g.lineTo(cx - 0.4, cy + 1.1); g.lineTo(cx + 1.5, cy - 1.2); g.stroke();
      } else if (it.jenis === "kini") {
        g.fillStyle = "#fff"; g.strokeStyle = RPW.emas; g.lineWidth = 0.55;
        g.beginPath(); g.arc(cx, cy, r + 0.6, 0, Math.PI * 2); g.stroke();
        g.beginPath(); g.arc(cx, cy, r - 0.2, 0, Math.PI * 2); g.fill(); g.stroke();
        g.fillStyle = RPW.navy; g.font = "bold 2.3px Arial"; g.textAlign = "center"; g.fillText(it.label || "", cx, cy + 0.8);
      } else {
        g.fillStyle = "#fff"; g.strokeStyle = RPW.tinta3; g.lineWidth = 0.35; g.setLineDash([0.8, 0.6]);
        g.beginPath(); g.arc(cx, cy, r - 0.2, 0, Math.PI * 2); g.fill(); g.stroke(); g.setLineDash([]);
        g.fillStyle = RPW.tinta3; g.font = "bold 2.3px Arial"; g.textAlign = "center"; g.fillText(it.label || "", cx, cy + 0.8);
      }
      g.restore();
      g.textAlign = "center"; g.fillStyle = RPW.tinta; g.font = "bold 2.25px Arial";
      const bs = rpTeksBungkus(g, it.nama, kol - 1.5);
      bs.forEach((b, k) => g.fillText(b, cx, 10.2 + k * 2.6));
      g.font = (it.jenis === "kini" ? "bold " : "") + "2.1px Arial"; g.fillStyle = it.jenis === "kini" ? RPW.tinta : RPW.tinta3;
      g.fillText(it.sub || "", cx, 10.2 + bs.length * 2.6 + 0.4);
    });
  });
}
// Grafik menit per pertemuan: di kelas (biru penuh) + mandiri (abu-abu muda), bertumpuk.
function rpImgGrafik(P) {
  const W = 84, H = 30, ki = 6.5, ka = 1, at = 2, bw0 = 4;
  const maks = Math.max(60, Math.ceil(Math.max(0, ...P.map((p) => (p.kelas || 0) + (p.mandiri || 0))) / 20) * 20);
  return rpKanvas(W, H, (g) => {
    const tg = H - at - bw0, lb = W - ki - ka, y = (v) => at + tg - v / maks * tg;
    g.font = "1.9px Arial"; g.textAlign = "right"; g.fillStyle = RPW.tinta3;
    for (let v = 0; v <= maks; v += maks > 120 ? 40 : 20) {
      g.strokeStyle = RPW.garis2; g.lineWidth = 0.18; g.beginPath(); g.moveTo(ki, y(v)); g.lineTo(W - ka, y(v)); g.stroke();
      g.fillText(String(v), ki - 1, y(v) + 0.7);
    }
    if (!P.length) { g.textAlign = "center"; g.font = "2.2px Arial"; g.fillText("Belum ada pertemuan tercatat", ki + lb / 2, at + tg / 2); return; }
    const kol = lb / P.length, bw = Math.min(kol * 0.6, 7);
    P.forEach((p, i) => {
      const x = ki + i * kol + (kol - bw) / 2, s = p.kelas || 0, m = p.mandiri || 0;
      if (s > 0) { g.fillStyle = RPW.navy; g.fillRect(x, y(s), bw, y(0) - y(s)); }
      if (m > 0) { const top = y(s + m); rpArsir(g, x, top, bw, y(s) - top); g.strokeStyle = RPW.navy; g.lineWidth = 0.2; g.strokeRect(x, top, bw, y(s) - top); }
      g.fillStyle = RPW.tinta3; g.textAlign = "center"; g.font = "1.9px Arial"; g.fillText(String(i + 1), x + bw / 2, H - 1.4);
    });
  });
}
function rpImgHadir(P) {
  const s = 3.1, j = 0.7;
  return rpKanvas(Math.max(P.length, 1) * (s + j), 3.3, (g) => P.forEach((p, i) => {
    const x = i * (s + j) + 0.1;
    if (p.hadir) { g.fillStyle = RPW.navy; g.fillRect(x, 0.1, s, s); }
    else { g.fillStyle = "#fff"; g.fillRect(x, 0.1, s, s); g.strokeStyle = RPW.tinta; g.lineWidth = 0.25; g.strokeRect(x + 0.12, 0.22, s - 0.24, s - 0.24);
      g.beginPath(); g.moveTo(x + 0.8, 0.9); g.lineTo(x + s - 0.8, s - 0.6); g.moveTo(x + s - 0.8, 0.9); g.lineTo(x + 0.8, s - 0.6); g.stroke(); }
  }));
}

/* ---------- susun isi satu rapor (teks + angka) ---------- */
function rpSusun(s, tes, atur, opsi) {
  const a = rpAngka(s), kd = rpKode(s), keadaan = kd[0], pt = rpPatokan(s, atur);
  const jalan = s.jalan || [], aw = s.awal, pc = s.puncak;
  // Kalimat utama
  let kalimat;
  if (!pc) kalimat = [["Belum ada latihan Matdas yang tercatat semester ini."]];
  else if (pc.tamat) kalimat = [["Dimulai dari "], [rpMateri(aw ? aw.nama_tingkat : ""), 1], [", kini sudah "], ["menamatkan seluruh tahapan", 1], ["."]];
  else if (aw && aw.tingkat === pc.tingkat) kalimat = [["Dimulai dari "], [`${rpMateri(aw.nama_tingkat)} level ${aw.level}`, 1], [", kini sudah sampai "], [`level ${pc.level}`, 1], ["."]];
  else kalimat = [["Dimulai dari "], [rpMateri(aw ? aw.nama_tingkat : pc.nama_tingkat), 1], [", kini sudah sampai "], [`${rpMateri(pc.nama_tingkat)} level ${pc.level}`, 1], ["."]];
  const pil = pt ? { atas: `Di atas target kelas ${pt.kelas}`, sesuai: `Sesuai target kelas ${pt.kelas}`, kejar: "Perlu dikejar" }[pt.st] : null;
  const nTuntasMateri = jalan.filter((m) => m.level.length && m.level.every((l) => l.st === "t" || l.st === "d")).length;
  const ket = pt ? `Target kelas ${pt.kelas} semester ini: tuntas ${pt.target}.` + (pt.st === "atas" ? ` ${rpPanggil(s.nama)} sudah melangkah lebih jauh.` : pt.st === "kejar" ? " Masih ada materi yang perlu dikejar di semester genap." : "")
    : pc ? `Semester ini berlatih di ${jalan.length} materi; ${nTuntasMateri} materi sudah dilalui seluruh levelnya.` + (s.tahapan ? " Latihan mengikuti tahapan khusus yang disusun guru." : "")
    : "";
  // Garis perjalanan (maks 8 titik)
  const berikut = (s.berikut || []).slice(0, 2);
  const titik = jalan.map((m) => {
    const kini = m.level.some((l) => l.st === "s");
    const semuaD = m.level.length && m.level.every((l) => l.st === "d");
    return kini ? { nama: rpMateri(m.nama), sub: "sekarang di sini", jenis: "kini", label: "L" + (pc ? pc.level : "") }
      : { nama: rpMateri(m.nama), sub: semuaD ? "lolos tes awal" : m.level.every((l) => l.st === "t" || l.st === "d") ? "tuntas" : "dilalui", jenis: "selesai" };
  });
  let jalanItem = titik.slice(), sisa = 8 - berikut.length;
  if (jalanItem.length > sisa) { const k = jalanItem.length - (sisa - 1); jalanItem = [{ nama: `${k} materi sebelumnya`, sub: "sudah dilalui", jenis: "selesai" }].concat(jalanItem.slice(-(sisa - 1))); }
  if (pc && pc.tamat) jalanItem.push({ nama: "Tahapan tamat", sub: "selesai", jenis: "selesai" });
  berikut.forEach((b, i) => jalanItem.push({ nama: rpMateri(b.nama), sub: "berikutnya", jenis: "nanti", label: String(jalanItem.length + 1) }));
  // Tabel materi (maks 8 baris)
  let materi = jalan.map((m) => {
    const t = m.level.filter((l) => l.st === "t").length, d = m.level.filter((l) => l.st === "d").length, n = m.level.length;
    const st = m.level.some((l) => l.st === "s") ? "Sedang" : (t + d === n && n) ? (t ? "Tuntas" : "Lolos tes awal") : (t + d ? "Sebagian" : "Belum");
    return { nama: rpMateri(m.nama), level: m.level, st, jml: `${t + d}/${n}` };
  });
  if (materi.length > 8) {
    const lama = materi.slice(0, materi.length - 7), lv = lama.flatMap((m) => m.level);
    materi = [{ nama: `${lama.length} materi sebelumnya`, level: [], st: "Tuntas", jml: `${lv.filter((l) => l.st === "t" || l.st === "d").length}/${lv.length}`, ringkas: true }].concat(materi.slice(-7));
  }
  // Pertemuan
  const P = s.pertemuan || [];
  // 15 Des 2026: kehadiran dari absensi yang diunggah guru/operator (total semester + sakit/izin/alpa).
  const hadirTeks = (!a.awal ? "Kehadiran belum diisi."
    : !a.nPert ? "Belum ada pertemuan."
    : `Hadir ${a.hadir} dari ${a.nPert} pertemuan (${a.pHadir}%).` + (a.hadir === a.nPert ? " Selalu hadir." : rpTidakHadirTeks(a.awal)))
    + (a.mandiri ? ` Latihan mandiri ${rpJamTeks(a.mandiri)}.` : "");
  // Asesmen
  let asesmen = null;
  if (tes && tes.ikut) {
    const lv = tes.level || [], tk = [...new Set(lv.map((g) => g.tingkat))];
    const banyak = tk.length > 1;
    const baris = lv.map((g) => ({ label: (banyak ? rpMateri(g.tingkat_nama).split(/\s+/).slice(0, 2).join(" ") + " " : "Level ") + (g.dari === g.sampai ? (banyak ? "L" : "") + g.dari : (banyak ? "L" : "") + g.dari + "–" + g.sampai),
      benar: g.benar, n: g.n, kuasai: g.kuasai }));
    const ul = rpUlang(s, tes), lemahList = lv.filter((g) => !g.kuasai).map((g) => `${rpMateri(g.tingkat_nama)} level ${g.dari}${g.sampai !== g.dari ? "–" + g.sampai : ""}`);
    let kes;
    if (!lemahList.length) kes = { judul: "Posisi tetap, tidak perlu mengulang", isi: "Semua level yang diujikan masih dikuasai." };
    else if (ul) kes = { judul: `Mengulang mulai ${ul.mulai}`, isi: `Belum dikuasai: ${lemahList.slice(0, 3).join("; ")}${lemahList.length > 3 ? ` (+${lemahList.length - 3} lagi)` : ""}.` };
    else kes = { judul: "Posisi tetap", isi: `Perlu diperkuat: ${lemahList.slice(0, 3).join("; ")}${lemahList.length > 3 ? ` (+${lemahList.length - 3} lagi)` : ""}. Bagian ini dilatih lagi saat dilalui.` };
    const tgl = tes.tanggal ? new Date(tes.tanggal) : null;
    asesmen = {
      tanggal: tgl ? `${RP_HARI[tgl.getDay()]}, ${tgl.getDate()} ${RP_BULAN[tgl.getMonth()]} ${tgl.getFullYear()}` : "",
      judulKlaster: `Tes materi awal (${tk.map((k) => rpMateri((lv.find((g) => g.tingkat === k) || {}).tingkat_nama)).join(", ")})`,
      skor: `${lv.reduce((x, g) => x + g.benar, 0)}/${lv.reduce((x, g) => x + g.n, 0)}`, baris,
      // 5 Des 2026 (keputusan user): Tes Umum TIDAK dimasukkan ke rapor (Word & link); tetap terlihat guru di Rekomendasi Semester.
      umum: null,
      kes,
    };
  }
  // Yang perlu dilatih
  const latih = (s.salah || []).map((x) => {
    const j = (typeof JENIS !== "undefined" && JENIS[x.jenis]) || null;
    return { judul: `${rpMateri(x.nama_tingkat)} level ${x.level}`, sub: x.ket || "",
      isi: `${x.n_salah} dari ${x.n} jawaban belum tepat.` + (j && x.jenis !== "lain" ? ` Paling sering: ${j.label.toLowerCase()}.` : " Paling sering: salah hitung.") };
  });
  // Langkah semester genap
  const p = s.posisi;
  const mulai = !p ? "Menunggu penempatan guru" : p.selesai ? "Tahapan sudah tamat" : `${rpMateri(p.nama_tingkat)}, level ${p.level}`;
  const mulaiKet = berikut.length ? `Berikutnya: ${berikut.map((b) => rpMateri(b.nama)).join(", ")}.` : (s.tahapan ? "Mengikuti tahapan khusus dari guru." : "");
  // Semua guru pembimbing kelompok (5 Des, user: MD10-1 dibimbing 2 guru → keduanya ditulis).
  const guruNama = (() => {
    const L = (s.guru || []).filter(Boolean);
    return L.length <= 1 ? (L[0] || "") : `${L.slice(0, -1).join(", ")} dan ${L[L.length - 1]}`;
  })();
  return { s, a, kd, keadaan, kalimat, pil, ket, jalanItem, materi, P, hadirTeks, asesmen, latih,
    mulai, mulaiKet, saranSiswa: RAPOR_SARAN[keadaan] || RAPOR_SARAN.B,
    catatan: rpIsiKalimat(kd, s, tes), guruNama };
}

/* ---------- masa rapor & kunci (16 Des 2026, keputusan user) ----------
   tutup = belum dibuka (Terbitkan/Batalkan ditolak server; catatan & kehadiran boleh), buka = masa rapor,
   kunci = sesudah rapor dibagikan: semua perubahan ditolak server kecuali siswa yang dibuka operator (dengan alasan).
   Server: mtd_rapor_masa_status / _masa_atur / _buka_siswa_simpan / _buka_siswa_batal. */
const rpMasaSt = () => (RP.masa && RP.masa.status) || "tutup";
const rpDibuka = (nisn) => RP.masa && (RP.masa.buka_siswa || []).find((b) => b.nisn === nisn) || null;
const rpTerkunci = (nisn) => rpMasaSt() === "kunci" && !rpDibuka(nisn);
async function rpMuatMasa(gambar = true) {
  try { RP.masa = await rpc("mtd_rapor_masa_status", { p_pin: PIN }); }
  catch (e) { RP.masa = null; console.error(e); }
  if (gambar) { rpGambarMasa(); if (RP.data) rpGambar(); }
}
function rpTombolMasa() {
  const st = rpMasaSt(), adaBuka = RP.siswa.some((s) => rpDibuka(s.nisn));
  const bisa = st === "buka" || (st === "kunci" && adaBuka);
  if ($("rp-terbit")) {
    $("rp-terbit").disabled = !RP.siswa.length || !bisa;
    $("rp-terbit").textContent = st === "kunci" ? "Terbitkan ulang (siswa dibuka)" : "Terbitkan untuk siswa";
    $("rp-terbit").title = st === "tutup" ? "Masa rapor belum dibuka operator" : st === "kunci" ? "Rapor dikunci; hanya siswa yang dibuka operator" : "Simpan rapor semua siswa yang tampil supaya bisa dilihat siswa lewat link";
  }
  if ($("rp-tarik") && !bisa) $("rp-tarik").disabled = true;
}
async function rpMasaAtur(status, pesan) {
  if (!confirm(pesan)) return;
  try { RP.masa = await rpc("mtd_rapor_masa_atur", { p_pin: PIN, p_status: status }); toast("Masa rapor diperbarui."); }
  catch (e) { toast("Gagal: " + e.message); }
  rpGambarMasa(); if (RP.data) rpGambar();
}
function rpGambarMasa() {
  const box = $("rp-masa"); if (!box) return;
  const m = RP.masa, admin = PERAN === "admin";
  if (!m) { box.className = "rp-masa"; box.innerHTML = '<span class="redup">Status masa rapor belum dimuat.</span>'; rpTombolMasa(); return; }
  const st = m.status, sejak = m.diubah ? ` sejak ${esc(rpWaktu(m.diubah))}${m.oleh ? ` oleh ${esc(m.oleh)}` : ""}` : "";
  box.className = "rp-masa " + st;
  let h = st === "tutup" ? `<b>⏸ Masa rapor semester ini belum dibuka.</b> Rapor belum bisa diterbitkan. Catatan guru dan kehadiran tetap bisa diisi.`
    : st === "buka" ? `<b>🟢 Masa rapor dibuka</b>${sejak}. Rapor bisa diterbitkan dan diperbaiki. Sesudah rapor dibagikan, operator <b>mengunci</b> rapor.`
    : `<b>🔒 Rapor semester ini dikunci</b>${sejak}. Rapor, catatan guru, dan kehadiran tidak bisa diubah lagi, kecuali siswa yang dibuka operator untuk kondisi khusus.`;
  const B = m.buka_siswa || [];
  if (st === "kunci" && B.length) h += `<div style="margin-top:6px"><b>Dibuka untuk diperbaiki</b> (terkunci lagi sesudah diterbitkan ulang):<ul>${B.map((b) =>
    `<li>${esc(b.nama)} (${esc(b.kelompok || "")}): ${esc(b.alasan)}${admin ? ` <button class="garis kecil" data-rpk="${esc(b.nisn)}" type="button" style="height:28px;min-height:0;margin:0 0 0 6px">Kunci lagi</button>` : ""}</li>`).join("")}</ul></div>`;
  if (admin) {
    const tb = [];
    if (st === "tutup") tb.push('<button class="utama" data-rpm="buka" type="button">Buka masa rapor</button>');
    if (st === "buka") tb.push('<button class="utama" data-rpm="kunci" type="button">🔒 Kunci rapor semester ini</button>', '<button class="garis" data-rpm="tutup" type="button">Tutup masa rapor</button>');
    if (st === "kunci") tb.push('<button class="garis" data-rpm="buka" type="button">Buka semua (kembali ke masa rapor)</button>');
    h += `<div class="rp-masa-aksi">${tb.join("")}</div>`;
    if (st === "kunci") {
      const calon = RP.siswa.filter((s) => !rpDibuka(s.nisn));
      h += `<div class="rp-masa-aksi"><b>Buka kunci siswa:</b>
        <select id="rp-bk-siswa">${calon.length ? calon.map((s) => `<option value="${esc(s.nisn)}">${esc(s.nama)} (${esc(s.kelompok)})</option>`).join("") : '<option value="">Pilih kelompok/kelas di bawah dulu</option>'}</select>
        <input id="rp-bk-alasan" maxlength="300" placeholder="Alasan wajib, mis. posisi berubah, rapor dicetak ulang">
        <button class="utama" id="rp-bk-simpan" type="button">Buka kunci</button></div>`;
    }
    const R = m.riwayat || [];
    if (R.length) h += `<details><summary>Riwayat masa rapor (${R.length})</summary><ul>${R.map((r) =>
      `<li>${esc(rpWaktu(r.waktu))} · ${esc(r.aksi)}${r.nama ? ` · ${esc(r.nama)}` : ""}${r.alasan ? ` · "${esc(r.alasan)}"` : ""}${r.oleh ? ` · ${esc(r.oleh)}` : ""}</li>`).join("")}</ul></details>`;
  }
  box.innerHTML = h;
  const pesan = { buka: st === "kunci" ? "Buka semua kunci dan kembali ke masa rapor? Semua guru bisa mengubah dan menerbitkan rapor lagi." : "Buka masa rapor semester ini? Guru bisa menerbitkan rapor.",
    kunci: "Kunci rapor semester ini?\n\nSesudah dikunci, guru dan operator tidak bisa lagi menerbitkan, membatalkan, mengganti catatan, atau mengunggah kehadiran untuk semester ini. Kondisi khusus: buka kunci per siswa dengan alasan.",
    tutup: "Tutup masa rapor? Rapor belum bisa diterbitkan sampai dibuka lagi (rapor yang sudah terbit tetap bisa dilihat siswa)." };
  box.querySelectorAll("[data-rpm]").forEach((b) => b.onclick = () => rpMasaAtur(b.dataset.rpm, pesan[b.dataset.rpm]));
  box.querySelectorAll("[data-rpk]").forEach((b) => b.onclick = async () => {
    try { RP.masa = await rpc("mtd_rapor_buka_siswa_batal", { p_pin: PIN, p_nisn: [b.dataset.rpk] }); toast("Siswa dikunci lagi."); }
    catch (e) { toast("Gagal: " + e.message); }
    rpGambarMasa(); if (RP.data) rpGambar();
  });
  if ($("rp-bk-simpan")) $("rp-bk-simpan").onclick = async () => {
    const n = $("rp-bk-siswa").value, alasan = $("rp-bk-alasan").value.trim();
    if (!n) return toast("Pilih siswa lebih dulu.");
    if (alasan.length < 5) return toast("Tulis alasan membuka kunci (paling sedikit 5 huruf).");
    try { RP.masa = await rpc("mtd_rapor_buka_siswa_simpan", { p_pin: PIN, p_nisn: [n], p_alasan: alasan }); toast("Kunci siswa dibuka. Perbaiki, lalu tekan Terbitkan ulang."); }
    catch (e) { toast("Gagal: " + e.message); }
    rpGambarMasa(); if (RP.data) rpGambar();
  };
  rpTombolMasa();
}
// Rapor beku (isi terbitan, v2) → bentuk yang dipakai lembar Word.
function rpDariBeku(isi) {
  const per = isi.periode || {};
  return {
    per: { nama: per.nama || "", dari: per.dari },
    opsi: { tanggal: isi.tanggal, tempat: isi.tempat || "Soreang" },
    R: { s: isi.siswa || {}, a: isi.angka || {}, kalimat: isi.kalimat || [], pil: isi.pil, ket: isi.ket, jalanItem: isi.jalan || [],
         materi: (isi.materi || []).map((m) => ({ ...m, level: (m.level || []).map((st) => (typeof st === "object" ? st : { st })) })),
         P: isi.pertemuan || [], hadirTeks: isi.hadirTeks || "", asesmen: isi.asesmen, latih: isi.latih || [], mulai: isi.mulai, mulaiKet: isi.mulaiKet,
         saranSiswa: isi.saran || [], catatan: isi.catatan || "", guruNama: isi.guru || "" },
  };
}

/* ---------- Word (.docx) ---------- */
function rpMuatDocx() {
  if (window.docx) return Promise.resolve(window.docx);
  if (rpMuatDocx._p) return rpMuatDocx._p;
  rpMuatDocx._p = new Promise((ok, gagal) => {
    const sc = document.createElement("script");
    sc.src = "https://cdn.jsdelivr.net/npm/docx@9.7.2/dist/index.iife.js";
    sc.integrity = "sha384-d/s8hkHbY0IMCgyk/5wQzBC3N/Bj6wMxwUhpiOn47Sk0UxrxpGbjhbX1ryD9WMMT"; sc.crossOrigin = "anonymous";
    sc.onload = () => window.docx ? ok(window.docx) : gagal(new Error("Pembuat Word gagal dimuat."));
    sc.onerror = () => { rpMuatDocx._p = null; gagal(new Error("Pembuat Word gagal dimuat. Periksa sambungan internet.")); };
    document.head.appendChild(sc);
  });
  return rpMuatDocx._p;
}
async function rpLogo() {
  if (rpLogo._u8) return rpLogo._u8;
  try { rpLogo._u8 = await rpLogoHitamPutih(await (await fetch("assets/logo.png")).blob()); } catch (e) { rpLogo._u8 = null; }
  return rpLogo._u8;
}
// 17 Des 2026: logo kuning penuh → garis hitam di atas putih (warna terang jadi putih, gelap/merah jadi hitam).
async function rpLogoHitamPutih(blob) {
  const bmp = await createImageBitmap(blob), c = document.createElement("canvas");
  c.width = bmp.width; c.height = bmp.height;
  const g = c.getContext("2d"); g.drawImage(bmp, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height), p = d.data;
  for (let i = 0; i < p.length; i += 4) {
    const v = (0.299 * p[i] + 0.587 * p[i + 1] + 0.114 * p[i + 2]) < 150 ? 0 : 255;
    p[i] = p[i + 1] = p[i + 2] = v;
  }
  g.putImageData(d, 0, 0);
  const b64 = c.toDataURL("image/png").split(",")[1], bin = atob(b64), u8 = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
  return u8;
}

async function rpBuatDocx(daftar, opsi) {
  const docx = await rpMuatDocx(), logo = await rpLogo();
  const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, ImageRun, WidthType, AlignmentType, BorderStyle,
          ShadingType, VerticalAlign, TableLayoutType, TabStopType, HeightRule } = docx;
  // 17 Des 2026: hitam-putih (dulu biru tua/emas/latar pucat). Teks hitam, keterangan abu tua, garis abu; tanpa arsiran latar.
  const F = "Arial", NAVY = "000000", T1 = "000000", T2 = "333333", T3 = "595959", GR = "808080", GR2 = "BFBFBF", EMAS = "000000", PUCAT = null;
  const W = 10941;   // lebar rancangan: 215 mm − 2 × 11 mm (semua ukuran di bawah ditulis untuk lebar ini)
  // 16 Des 2026: marjin kiri-kanan 11 → 16 mm; semua lebar sel/tabel/tab/gambar diskalakan dengan K.
  const MKK = 907, K = (12189 - 2 * MKK) / W, S = (x) => Math.round(x * K);
  const nol = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
  const tanpa = { top: nol, bottom: nol, left: nol, right: nol };
  const garis = (c = GR, sz = 4) => ({ style: BorderStyle.SINGLE, size: sz, color: c });
  const kotak = (c = GR, sz = 4) => ({ top: garis(c, sz), bottom: garis(c, sz), left: garis(c, sz), right: garis(c, sz) });
  const run = (t, o = {}) => new TextRun({ text: String(t), font: F, size: o.size || 16, bold: o.bold, italics: o.italics, color: o.color || T1, allCaps: o.caps, characterSpacing: o.sp });
  const par = (isi, o = {}) => new Paragraph({ alignment: o.align, keepLines: true,
    spacing: { before: o.before || 0, after: o.after || 0, line: o.line || 240, lineRule: o.lineRule }, indent: o.indent, border: o.border, tabStops: o.tabs,
    children: (Array.isArray(isi) ? isi : [isi]).filter(Boolean) });
  const teks = (t, o = {}) => par(run(t, o), o);
  const label = (t, o = {}) => teks(t, { size: 13, bold: true, color: T3, caps: true, sp: 10, ...o });
  const img = (g, o = {}) => new ImageRun({ type: "png", data: g.data, transformation: { width: Math.round((o.w || g.w) * K), height: Math.round((o.h || g.h) * K) } });
  const sel = (isi, w, o = {}) => new TableCell({ width: { size: S(w), type: WidthType.DXA }, columnSpan: o.span, borders: o.borders || tanpa,
    shading: o.shade ? { fill: o.shade, type: ShadingType.CLEAR, color: "auto" } : undefined, verticalAlign: o.v || VerticalAlign.TOP,
    margins: { top: o.mt ?? 30, bottom: o.mb ?? 30, left: o.ml ?? 80, right: o.mr ?? 80 }, children: Array.isArray(isi) ? isi : [isi] });
  const tabel = (lebar, baris, o = {}) => new Table({ width: { size: lebar.map(S).reduce((a, b) => a + b, 0), type: WidthType.DXA }, columnWidths: lebar.map(S),
    layout: TableLayoutType.FIXED, borders: o.borders || { top: nol, bottom: nol, left: nol, right: nol, insideHorizontal: nol, insideVertical: nol }, rows: baris });
  const baris = (sel2, o = {}) => new TableRow({ children: sel2, cantSplit: true, height: o.h ? { value: o.h, rule: HeightRule.ATLEAST } : undefined });
  const jarak = (tw = 90) => new Paragraph({ spacing: { before: 0, after: 0, line: tw, lineRule: "exact" }, children: [run("", { size: 2 })] });
  const judul = (t, kecil, lebar = W) => par([run(t, { size: 21, bold: true, color: NAVY }), ...(kecil ? [run("\t" + kecil, { size: 14, color: T3 })] : [])],
    { border: { left: { style: BorderStyle.SINGLE, size: 18, color: EMAS, space: 4 } }, indent: { left: 90 }, after: 50, tabs: [{ type: TabStopType.RIGHT, position: S(lebar - 120) }] });
  const kotakT = { t: rpImgTanda("t"), d: rpImgTanda("d"), s: rpImgTanda("s"), b: rpImgTanda("b") };
  const legenda = (L) => par(L.flatMap(([st, t], i) => [img(kotakT[st]), run(" " + t + (i < L.length - 1 ? "     " : ""), { size: 13, color: T2 })]), { before: 30 });
  const bulet = (t) => par([run("•  ", { size: 15, color: NAVY, bold: true }), run(t, { size: 15 })], { indent: { left: 150, hanging: 150 }, after: 10 });

  const GAP = 200;
  // 16 Des 2026: per/opsi/tanda dari rapor beku (cetak ulang sama persis dengan yang dibagikan) atau data terkini (draf).
  function lembar(R, per, opsi, tanda) {
    const s = R.s;
    const ta = (per.nama || "").split(" ")[0], smt = /genap/i.test(per.nama) ? "Semester Genap" : "Semester Ganjil";
    const out = [];
    // Kop
    out.push(tabel([900, 7641, 2400], [baris([
      sel(logo ? par(new ImageRun({ type: "png", data: logo, transformation: { width: 48, height: 48 } })) : teks(""), 900, { v: VerticalAlign.CENTER, ml: 0, borders: { ...tanpa, bottom: { style: BorderStyle.DOUBLE, size: 6, color: NAVY } } }),
      sel([teks("SMA PLUS MERDEKA SOREANG", { size: 15, bold: true, color: T2, sp: 30 }), teks("Rapor Perkembangan Matematika Dasar", { size: 34, bold: true, color: NAVY, before: 10 })], 7641,
        { v: VerticalAlign.CENTER, borders: { ...tanpa, bottom: { style: BorderStyle.DOUBLE, size: 6, color: NAVY } } }),
      sel([teks("TAHUN AJARAN", { size: 13, bold: true, color: T3, sp: 20, align: AlignmentType.RIGHT }), teks(ta, { size: 24, bold: true, color: NAVY, align: AlignmentType.RIGHT }),
        teks(smt.toUpperCase(), { size: 13, bold: true, color: T3, sp: 20, align: AlignmentType.RIGHT })], 2400,
        { v: VerticalAlign.CENTER, mr: 0, borders: { ...tanpa, left: garis(GR), bottom: { style: BorderStyle.DOUBLE, size: 6, color: NAVY } } }),
    ])]));
    out.push(jarak(320));   // 16 Des 2026: jarak garis kop ↔ kotak siswa diperlebar
    // Identitas
    const idW = [4558, 2507, 1595, 2281];
    out.push(tabel(idW, [baris([
      sel([label("Nama siswa"), teks(s.nama, { size: 23, bold: true })], idW[0], { borders: kotak() }),
      sel([label("NISN"), teks(s.nisn, { size: 19, bold: true })], idW[1], { borders: kotak() }),
      sel([label("Kelas"), teks(s.kelas, { size: 19, bold: true })], idW[2], { borders: kotak() }),
      sel([label("Kelompok Matdas"), teks(s.kelompok, { size: 19, bold: true })], idW[3], { borders: kotak() }),
    ])]));
    out.push(jarak(300));   // 16 Des 2026: jarak kotak siswa ↔ Perjalanan semester diperlebar
    // Perjalanan
    out.push(judul("Perjalanan semester ini"));
    const kal = par(R.kalimat.map(([t, em]) => run(t, { size: 22, bold: true, color: em ? NAVY : T1 })), { line: 250 });
    const utamaBorder = { top: garis(), bottom: garis(), right: garis(), left: garis(NAVY, 24) };
    out.push(tabel(R.pil ? [8041, 2900] : [W], [baris(R.pil ? [
      sel([kal, ...(R.ket ? [teks(R.ket, { size: 15, color: T2, before: 30 })] : [])], 8041, { borders: { ...utamaBorder, right: nol }, ml: 140, mt: 60, mb: 60, v: VerticalAlign.CENTER }),
      sel(par(run(R.pil, { size: 15, bold: true, color: NAVY }), { align: AlignmentType.CENTER, border: { top: garis(NAVY, 8), bottom: garis(NAVY, 8), left: garis(NAVY, 8), right: garis(NAVY, 8) } }), 2900,
        { borders: { ...utamaBorder, left: nol }, v: VerticalAlign.CENTER }),
    ] : [sel([kal, ...(R.ket ? [teks(R.ket, { size: 15, color: T2, before: 30 })] : [])], W, { borders: utamaBorder, ml: 140, mt: 60, mb: 60 })])]));
    if (R.jalanItem.length) { out.push(jarak(80)); out.push(tabel([W], [baris([sel(par(img(rpImgJalan(R.jalanItem))), W, { ml: 0, mr: 0, mt: 0, mb: 0 })])])); }
    out.push(jarak(110));
    // Angka ringkas
    const [jm, mn] = rpJam(R.a.kelas + R.a.mandiri);
    const ubin = [
      ["Level dituntaskan", [[String(s.n_tuntas || 0), 30]], R.a.lewat ? `+ ${R.a.lewat} level lolos tes awal` : "semester ini"],
      ["Kehadiran", R.a.pHadir == null ? [["–", 30]] : [[String(R.a.pHadir), 30], ["%", 18, T3]], rpHadirKet(R.a)],   // 15 Des 2026: persentase + S/I/A
      ["Waktu berlatih", jm ? [[String(jm), 30], [" jam ", 18, T3], [String(mn), 30], [" mnt", 18, T3]] : [[String(mn), 30], [" mnt", 18, T3]], R.a.mandiri ? `${rpJamTeks(R.a.mandiri)} latihan mandiri` : "di kelas"],
      ["Jawaban benar", R.a.pBenar == null ? [["–", 30]] : [[String(R.a.pBenar), 30], ["%", 18, T3]], `dari ${R.a.n.toLocaleString("id-ID")} soal dikerjakan`],
    ];
    const uW = [2627, 144, 2627, 144, 2627, 144, 2628];
    out.push(tabel(uW, [baris(ubin.flatMap((u, i) => {
      const c = sel([label(u[0]), par(u[1].map(([t, sz, c2]) => run(t, { size: sz, bold: true, color: c2 || NAVY })), { line: 280 }), teks(u[2], { size: 14, color: T2 })], uW[i * 2], { borders: kotak(), ml: 120 });
      return i < 3 ? [c, sel(teks(""), 144)] : [c];
    }))]));
    out.push(jarak(GAP));
    // Dua kolom: materi | kesungguhan
    const kiri = 5700, sela = 241, kanan = W - kiri - sela;
    const mW = [2150, 1700, 1000, 750];   // = 5600 (+ margin sel)
    const mBaris = [baris(["Materi", "Level", "Keadaan", "Tuntas"].map((h, i) => sel(teks(h, { size: 12, bold: true, color: T3, caps: true, sp: 10, align: i === 3 ? AlignmentType.RIGHT : undefined }), mW[i],
      { borders: { ...tanpa, bottom: garis() }, ml: 40, mr: 40, mt: 0, mb: 40 })))];
    R.materi.forEach((m) => mBaris.push(baris([
      sel(teks(m.nama, { size: 15, bold: true }), mW[0], { borders: { ...tanpa, bottom: garis(GR2) }, ml: 40, mr: 40, v: VerticalAlign.CENTER }),
      sel(m.level.length ? par(img(rpImgKotak(m.level))) : teks("…", { size: 15, color: T3 }), mW[1], { borders: { ...tanpa, bottom: garis(GR2) }, ml: 40, mr: 40, v: VerticalAlign.CENTER }),
      sel(teks((m.st === "Sedang" ? "● " : "") + m.st, { size: 13, bold: true, color: m.st === "Lolos tes awal" ? T2 : T1 }), mW[2], { borders: { ...tanpa, bottom: garis(GR2) }, ml: 40, mr: 40, v: VerticalAlign.CENTER }),
      sel(teks(m.jml, { size: 14, color: T2, align: AlignmentType.RIGHT }), mW[3], { borders: { ...tanpa, bottom: garis(GR2) }, ml: 40, mr: 40, v: VerticalAlign.CENTER }),
    ])));
    if (!R.materi.length) mBaris.push(baris([sel(teks("Belum ada materi yang dilalui semester ini.", { size: 15, color: T2 }), mW.reduce((a, b) => a + b, 0), { span: 4, ml: 40 })]));
    const isiKiri = [judul("Materi yang dikuasai", "1 kotak = 1 level", kiri), tabel(mW, mBaris),
      legenda([["t", "Dituntaskan"], ["d", "Lolos tes awal"], ["s", "Sedang dikerjakan"], ["b", "Belum"]])];
    const isiKanan = [judul("Kesungguhan berlatih", "menit per pertemuan", kanan),
      par([img(kotakT.t), run(" Di kelas (sesi Matdas)     ", { size: 13, color: T2 }), img(kotakT.d), run(" Latihan mandiri", { size: 13, color: T2 })], { after: 30 }),
      par(img(rpImgGrafik(R.P))),
      teks(R.hadirTeks, { size: 14, color: T2, before: 40 })];   // 15 Des 2026: kotak hadir per sesi aplikasi dihapus (kehadiran dari absensi)
    out.push(tabel([kiri, sela, kanan], [baris([sel(isiKiri, kiri, { ml: 0, mr: 0, mt: 0, mb: 0 }), sel(teks(""), sela), sel(isiKanan, kanan, { ml: 0, mr: 0, mt: 0, mb: 0 })])]));
    out.push(jarak(GAP));
    // Asesmen akhir semester
    const tW = [3560, 130, 3560, 130, 3561], dalam = 3560 - 200;
    const barisNilai = (L, c) => tabel(c ? [1450, 1300, 420, 190] : [1960, 980, 420], L.map((b) => baris([
      sel(teks(b.label, { size: 13, color: T2 }), c ? 1450 : 1960, { ml: 0, mr: 40, mt: 6, mb: 6, v: VerticalAlign.CENTER }),
      sel(par(img(rpImgBar(b.n ? b.benar / b.n : 0, c ? !b.kuasai : b.rendah, c ? 20 : 15))), c ? 1300 : 980, { ml: 0, mr: 0, mt: 6, mb: 6, v: VerticalAlign.CENTER }),
      sel(teks(`${b.benar}/${b.n}`, { size: 13, bold: true, align: AlignmentType.RIGHT }), 420, { ml: 20, mr: 0, mt: 6, mb: 6, v: VerticalAlign.CENTER }),
      ...(c ? [sel(teks(b.kuasai ? "✓" : "", { size: 14, bold: true, color: NAVY, align: AlignmentType.RIGHT }), 190, { ml: 0, mr: 0, mt: 6, mb: 6, v: VerticalAlign.CENTER })] : []),
    ])));
    const kartuJudul = (t, skor) => par([run(t, { size: 15, bold: true }), ...(skor ? [run("\t" + skor, { size: 20, bold: true, color: NAVY })] : [])],
      { tabs: [{ type: TabStopType.RIGHT, position: S(dalam) }], after: 30 });
    const As = R.asesmen;
    out.push(judul("Hasil asesmen akhir semester", As ? `Tes klaster Matdas, ${As.tanggal}` : "Tes klaster Matdas"));
    let kartu;
    if (As) {
      kartu = [
        // Tanpa kartu Tes Umum (keputusan user 5 Des): kartu tes klaster mengisi tiga kolom pertama.
        sel([kartuJudul(As.judulKlaster, As.skor), barisNilai(As.baris, true), teks("✓ dikuasai = benar paling sedikit 2/3 soal level itu", { size: 12, color: T2, before: 30 })], tW[0] + tW[1] + tW[2], { span: 3, borders: kotak(), ml: 100, mr: 100, mt: 50, mb: 50 }),
        sel(teks(""), tW[3]),
        sel([label("Kesimpulan dari asesmen"), teks(As.kes.judul, { size: 20, bold: true, color: NAVY, before: 30 }), teks(As.kes.isi, { size: 14, before: 40 }),
          teks("Posisi semester genap ditinjau guru dari hasil ini.", { size: 12, color: T2, before: 50 })], tW[4], { borders: kotak(NAVY, 10), shade: PUCAT, ml: 120, mr: 100, mt: 60, mb: 50 }),
      ];
    } else {
      kartu = [sel([teks("Belum mengikuti tes klaster akhir semester.", { size: 17, bold: true, color: NAVY }),
        teks("Hasil asesmen dapat dilihat guru setelah tes susulan dikerjakan. Posisi semester genap mengikuti posisi latihan terakhir.", { size: 14, color: T2, before: 30 })],
        W, { span: 5, borders: kotak(NAVY, 10), shade: PUCAT, ml: 140, mt: 60, mb: 60 })];
    }
    out.push(tabel(tW, [baris(kartu)]));
    out.push(jarak(GAP));
    // Yang perlu dilatih
    out.push(judul("Yang masih perlu dilatih", "dari kesalahan yang paling sering muncul"));
    const L3 = R.latih.length ? R.latih : [{ judul: "Tidak ada kesalahan berulang", sub: "", isi: "Pertahankan ketelitian saat berlatih." }];
    const lW = [3600, 70, 3600, 70, 3601];
    out.push(tabel(lW, [baris([0, 1, 2].flatMap((i) => {
      const x = L3[i];
      const c = sel(x ? [par([run(x.judul, { size: 16, bold: true }), ...(x.sub ? [run("  ·  " + x.sub, { size: 13, color: T3 })] : [])]), teks(x.isi, { size: 14, before: 20 })] : teks(""), lW[i * 2],
        { borders: x ? { ...tanpa, left: garis(GR, 16) } : tanpa, ml: 130, mt: 10, mb: 10 });
      return i < 2 ? [c, sel(teks(""), lW[i * 2 + 1])] : [c];
    }))]));
    out.push(jarak(GAP));
    // Langkah semester genap
    out.push(judul("Langkah semester genap"));
    // Dua kotak sama lebar: Mulai dari | saran untuk siswa (kotak "Untuk orang tua" dihapus, keputusan user 1 Des).
    const gW = [5405, 131, 5405];
    out.push(tabel(gW, [baris([
      sel([label("Mulai dari"), teks(R.mulai, { size: 20, bold: true, color: NAVY, before: 20 }), ...(R.mulaiKet ? [teks(R.mulaiKet, { size: 14, before: 30 })] : [])], gW[0], { borders: kotak(NAVY, 10), shade: PUCAT, ml: 120, mt: 60, mb: 60 }),
      sel(teks(""), gW[1]),
      sel([label(`Untuk ${rpPanggil(s.nama)}`, { after: 20 }), ...R.saranSiswa.map(bulet)], gW[2], { borders: kotak(), ml: 120, mt: 60, mb: 60 }),
    ])]));
    out.push(par([run(`“${R.catatan}”`, { size: 17, italics: true }), run("   Catatan guru Matematika Dasar", { size: 13, color: T3 })],
      { border: { left: { style: BorderStyle.SINGLE, size: 24, color: EMAS, space: 6 } }, indent: { left: 120 }, before: 110 }));
    out.push(jarak(110));
    out.push(par([run("Level", { size: 13, bold: true }), run(": tahap latihan dari mudah ke sulit.  ", { size: 13, color: T2 }), run("Tuntas", { size: 13, bold: true }),
      run(": selesai lewat latihan di aplikasi.  ", { size: 13, color: T2 }), run("Lolos tes awal", { size: 13, bold: true }), run(": sudah dikuasai saat tes awal.  ", { size: 13, color: T2 }),
      run("Tes klaster", { size: 13, bold: true }), run(": asesmen akhir semester.", { size: 13, color: T2 })], { border: { top: garis(GR2, 4) }, before: 40 }));
    // Tanpa ruang tanda tangan (keputusan user 5 Des): tempat/tanggal, nama guru Matdas, keterangan kecil miring.
    out.push(par(run(`${opsi.tempat}, ${rpTgl(opsi.tanggal)}`, { size: 15, color: T2 }), { align: AlignmentType.RIGHT, before: 320 }));   // 16 Des 2026: jarak sebelum tempat-tanggal diperlebar
    if (R.guruNama) out.push(par([run("Guru Matematika Dasar: ", { size: 15, color: T2 }), run(R.guruNama, { size: 15, bold: true })], { align: AlignmentType.RIGHT, before: 20 }));
    out.push(par(run("Dicetak dari sistem Matematika Dasar" + (tanda ? ` · ${tanda}` : ""), { size: 13, italics: true, color: T3 }), { align: AlignmentType.RIGHT, before: R.guruNama ? 420 : 20 }));   // 16 Des 2026: jarak sesudah nama guru
    out.push(par([run(`Data dari aplikasi Matematika Dasar, ${rpTgl(per.dari)} – ${rpTgl(opsi.tanggal)}`, { size: 12, color: T3 }), run("\tSMA Plus Merdeka Soreang", { size: 12, color: T3 })],
      { border: { top: garis(GR2, 4) }, before: 90, tabs: [{ type: TabStopType.RIGHT, position: S(W) }] }));
    return out;
  }

  // Siswa yang rapornya sudah diterbitkan: Word dari isi beku di server. Belum diterbitkan: data terkini, bertanda DRAF.
  const beku = {}, nT = daftar.filter((s) => RP.terbit[s.nisn]).map((s) => s.nisn);
  for (let i = 0; i < nT.length; i += 100)
    (await rpc("mtd_rapor_terbit_isi", { p_pin: PIN, p_nisn: nT.slice(i, i + 100), p_periode: null }) || []).forEach((x) => { beku[x.nisn] = x; });
  const sections = daftar.map((s) => {
    const b = beku[s.nisn];
    const isi = b ? rpDariBeku(b.isi) : null;
    const tanda = !b ? "DRAF: belum diterbitkan, isi masih bisa berubah"
      : b.ulang ? `Cetak ulang ${rpTgl(new Date().toISOString())} (diterbitkan ulang ${rpWaktu(b.ulang_waktu)}${b.ulang_alasan ? `: ${b.ulang_alasan}` : ""})`
      : `Sesuai rapor yang diterbitkan ${rpWaktu(b.terbit)}`;
    return {
      properties: { page: { size: { width: 12189, height: 18709 }, margin: { top: 680, bottom: 300, left: MKK, right: MKK, header: 0, footer: 0 } } },
      children: isi ? lembar(isi.R, isi.per, isi.opsi, tanda) : lembar(rpSusun(s, rpTes(s.nisn), RP.data.atur, opsi), RP.data.periode, opsi, tanda),
    };
  });
  const doc = new Document({ creator: "SMA Plus Merdeka Soreang", title: "Rapor Matematika Dasar",
    styles: { default: { document: { run: { font: F, size: 16 }, paragraph: { spacing: { before: 0, after: 0 } } } } }, sections });
  return Packer.toBlob(doc);
}

const rpOpsi = () => ({ tanggal: $("rp-tgl").value || new Date().toISOString().slice(0, 10), tempat: "Soreang" });
// Satu berkas Word per kelas (rombel) untuk siswa kelompok yang tampil, diunduh berurutan.
async function rpUnduhPerKelas(tombol) {
  if (!RP.data || !RP.siswa.length) return toast("Pilih kelompok lebih dulu.");
  const kelas = [...new Set(RP.siswa.map((s) => s.kelas))].sort((x, y) => x.localeCompare(y, "id", { numeric: true }));
  const lama = tombol.textContent; tombol.disabled = true;
  try {
    for (const [i, k] of kelas.entries()) {
      tombol.textContent = `Menyiapkan ${i + 1}/${kelas.length}…`;
      const daftar = RP.siswa.filter((s) => s.kelas === k);
      await simpanBerkas(await rpBuatDocx(daftar, rpOpsi()), `Rapor_Matdas_${potongNama(RP.nilai)}_kelas_${potongNama(k)}.docx`);
      if (i < kelas.length - 1) await new Promise((r) => setTimeout(r, 700));
    }
    toast(`${kelas.length} berkas rapor diunduh (satu per kelas). Bila Chrome bertanya "unduh beberapa berkas", pilih Izinkan.`);
  } catch (e) { console.error(e); toast("Gagal menyusun rapor: " + e.message); }
  finally { tombol.disabled = false; tombol.textContent = lama; }
}
// 18 Des 2026 (permintaan user): rapor dikumpulkan per rombel karena dibagikan wali kelas.
// Operator: satu berkas Word per kelas untuk SEMUA kelas, berurutan (data tiap kelas dimuat seperti memilih kelas itu).
async function rpUnduhSemuaKelas(tombol) {
  const kelas = [...$("rp-pilih").options].map((o) => o.value).filter(Boolean);
  if (!kelas.length) return toast("Daftar kelas belum ada. Pilih Cakupan: Per kelas (rombel) lebih dulu.");
  if (!confirm(`Unduh rapor ${kelas.length} kelas (satu berkas Word per kelas)? Proses ini memakan waktu beberapa menit. Bila Chrome bertanya "unduh beberapa berkas", pilih Izinkan.`)) return;
  const lama = tombol.textContent, gagal = []; tombol.disabled = true;
  try {
    for (const [i, k] of kelas.entries()) {
      tombol.textContent = `Menyiapkan ${i + 1}/${kelas.length}…`;
      $("rp-pilih").value = k; await rpMuat();
      if (RP.cakupan !== "kelas" || RP.nilai !== k || !RP.siswa.length) { gagal.push(k); continue; }
      await simpanBerkas(await rpBuatDocx(RP.siswa, rpOpsi()), `Rapor_Matdas_kelas_${potongNama(k)}.docx`);
      if (i < kelas.length - 1) await new Promise((r) => setTimeout(r, 700));
    }
    toast(`${kelas.length - gagal.length} berkas rapor diunduh (satu per kelas).` + (gagal.length ? ` Gagal/kosong: ${gagal.join(", ")}` : ""));
  } catch (e) { console.error(e); toast("Gagal menyusun rapor: " + e.message); }
  finally { tombol.disabled = false; tombol.textContent = lama; }
}
async function rpUnduh(tombol, daftar) {
  if (!RP.data || !daftar.length) return toast("Pilih kelompok atau kelas lebih dulu.");
  const opsi = rpOpsi();
  const lama = tombol.textContent; tombol.disabled = true; tombol.textContent = "Menyiapkan…";
  try {
    const blob = await rpBuatDocx(daftar, opsi);
    const nama = daftar.length === 1 ? `Rapor_Matdas_${potongNama(daftar[0].nama)}.docx` : `Rapor_Matdas_${potongNama(RP.nilai)}_${tglBerkas()}.docx`;
    await simpanBerkas(blob, nama);
    if (SIMPAN_TERAKHIR !== "batal") toast(`Rapor diunduh: ${nama} (${daftar.length} siswa)`);
  } catch (e) { console.error(e); toast("Gagal menyusun rapor: " + e.message); }
  finally { tombol.disabled = false; tombol.textContent = lama; }
}

/* ---------- pasang ---------- */
(function rpPasang() {
  if (!$("rp-kartu")) return;
  $("rp-tgl").value = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const segarkan = async () => { await rpPilihan(); if ($("rp-pilih").value) rpMuat(); };
  $("rp-cakupan").onchange = segarkan;
  $("rp-pilih").onchange = () => rpMuat();
  $("rp-muat").onclick = () => rpMuat();
  $("rp-unduh").onclick = (ev) => rpUnduh(ev.currentTarget, RP.siswa);
  $("rp-unduh-kelas").onclick = (ev) => rpUnduhPerKelas(ev.currentTarget);
  $("rp-unduh-semua").onclick = (ev) => rpUnduhSemuaKelas(ev.currentTarget);
  $("rp-terbit").onclick = (ev) => rpTerbitkan(ev.currentTarget);
  $("rp-tarik").onclick = (ev) => rpTarik(ev.currentTarget);
  const link = new URL("rapor.html", location.href).href;
  $("rp-link").href = link; $("rp-link").textContent = link;
  $("rp-salin").onclick = async () => { try { await navigator.clipboard.writeText(link); toast("Link rapor disalin."); } catch (e) { prompt("Salin link ini:", link); } };
  // Kelompok yang dipilih di atas halaman berlaku juga untuk rapor (bila tab Rekomendasi Semester sedang terbuka).
  $("pil-kelas").addEventListener("change", () => {
    if (!pilKel() || pilKel() === "-") return;
    $("rp-cakupan").value = "kelompok";
    if (!$("pk-rekom").classList.contains("hidden")) segarkan(); else RP.basi = true;
  });
  $("rp-atur").addEventListener("toggle", () => { if ($("rp-atur").open) rpGambarAtur(); });
  // Isi pilihan saat subtab Rekomendasi Semester dibuka (G & RM sudah ada).
  document.querySelectorAll('.subtab [data-sub="rekom"]').forEach((b) => b.addEventListener("click", () => setTimeout(async () => {
    await rpPilihan(); rpGambarAtur(); if (!$("rp-ha-unduh")) rpGambarHadir(); rpMuatMasa();
    if ($("rp-pilih").value && (RP.basi || !RP.data || RP.nilai !== $("rp-pilih").value)) { RP.basi = false; rpMuat(); }
  }, 0)));
  rpMuatDocx.siap = () => rpMuatDocx().catch(() => {});
  $("rp-unduh").addEventListener("pointerover", rpMuatDocx.siap, { passive: true });
})();
