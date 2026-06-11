var _data = {};

// Fungsi format mata uang Rupiah
function rp(n) {
  return "Rp " + Number(n).toLocaleString("id-ID");
}

// Fungsi membuat baris ringkasan/struk standar
function baris(key, val) {
  return "<div class='struk-row'><span class='key'>" + key + "</span><span class='val'>" + val + "</span></div>";
}

// Fungsi membuat baris ringkasan/struk dengan warna kelas khusus
function barisKelas(key, val, kelas) {
  return "<div class='struk-row " + kelas + "'><span class='key'>" + key + "</span><span class='val'>" + val + "</span></div>";
}

// Fungsi mengatur progress step indicator
function setStep(n) {
  for (var i = 1; i <= 3; i++) {
    document.getElementById("step" + i).classList.toggle("active", i <= n);
  }
}

// Fungsi memunculkan pesan error
function showErr(id, msg) {
  var el = document.getElementById(id);
  el.textContent = msg;
  el.classList.remove("hidden");
}

// Fungsi menyembunyikan pesan error
function clearErr(id) {
  document.getElementById(id).classList.add("hidden");
}

// Fungsi Tahap 1: Validasi input dan hitung total biaya + diskon
function hitungTotal() {
  clearErr("err-input");
  var idP   = document.getElementById("idPembeli").value.trim();
  var namaP = document.getElementById("namaPembeli").value.trim();
  var idB   = document.getElementById("idBarang").value.trim();
  var namaB = document.getElementById("namaBarang").value.trim();
  var harga = Number(document.getElementById("hargaSatuan").value);
  var jml   = Number(document.getElementById("jumlahBeli").value);

  if (!idP || !namaP || !idB || !namaB || !harga || !jml) {
    showErr("err-input", "⚠ Semua field wajib diisi!");
    return;
  }
  if (harga <= 0 || jml <= 0) {
    showErr("err-input", "⚠ Harga dan jumlah harus lebih dari 0.");
    return;
  }

  var jumlahBelanja = harga * jml;
  // Diskon 5% jika belanja >= Rp 3.500.000
  var diskon = jumlahBelanja >= 3500000 ? jumlahBelanja * 0.05 : 0;
  var totalBayar = jumlahBelanja - diskon;

  _data = { idP, namaP, idB, namaB, harga, jml, jumlahBelanja, diskon, totalBayar };

  document.getElementById("ringkasan").innerHTML =
    baris("ID Pembeli", idP) +
    baris("Nama Pembeli", namaP) +
    "<hr class='divider'>" +
    baris("ID Barang", idB) +
    baris("Nama Barang", namaB) +
    baris("Harga Satuan", rp(harga)) +
    baris("Jumlah Beli", jml + " pcs") +
    "<hr class='divider'>" +
    baris("Jumlah Belanja", rp(jumlahBelanja)) +
    (diskon > 0 ? barisKelas("Diskon (5%)", "- " + rp(diskon), "diskon") : "");

  document.getElementById("total-preview-val").textContent = rp(totalBayar);
  document.getElementById("uangKonsumen").value = "";

  document.getElementById("form-input").classList.add("hidden");
  document.getElementById("form-bayar").classList.remove("hidden");
  document.getElementById("form-struk").classList.add("hidden");
  setStep(2);
  setTimeout(function(){ document.getElementById("uangKonsumen").focus(); }, 100);
}

// Fungsi Tahap 2: Proses pembayaran dan hitung kembalian
function prosesBayar() {
  clearErr("err-bayar");
  var uang = Number(document.getElementById("uangKonsumen").value);
  if (!uang || uang <= 0) {
    showErr("err-bayar", "⚠ Masukkan jumlah uang konsumen!");
    return;
  }
  if (uang < _data.totalBayar) {
    showErr("err-bayar", "⚠ Uang kurang! Total bayar " + rp(_data.totalBayar));
    return;
  }

  var kembalian = uang - _data.totalBayar;

  document.getElementById("struk").innerHTML =
    baris("ID Pembeli",     _data.idP) +
    baris("Nama Pembeli",   _data.namaP) +
    "<hr class='divider'>" +
    baris("ID Barang",      _data.idB) +
    baris("Nama Barang",    _data.namaB) +
    baris("Harga Satuan",   rp(_data.harga)) +
    baris("Jumlah Beli",    _data.jml + " pcs") +
    "<hr class='divider'>" +
    baris("Jumlah Belanja", rp(_data.jumlahBelanja)) +
    (_data.diskon > 0 ? barisKelas("Diskon (5%)", "- " + rp(_data.diskon), "diskon") : "") +
    barisKelas("Total Bayar",      rp(_data.totalBayar), "total") +
    baris("Uang Konsumen",         rp(uang)) +
    barisKelas("Uang Kembalian",   rp(kembalian), "kembalian");

  document.getElementById("form-input").classList.add("hidden");
  document.getElementById("form-bayar").classList.add("hidden");
  document.getElementById("form-struk").classList.remove("hidden");
  setStep(3);
}

// Kembali ke menu pengeditan data dari ringkasan bayar
function kembaliEdit() {
  document.getElementById("form-input").classList.remove("hidden");
  document.getElementById("form-bayar").classList.add("hidden");
  setStep(1);
}

// Mengosongkan form untuk menginput data transaksi baru
function inputLagi() {
  ["idPembeli","namaPembeli","idBarang","namaBarang","hargaSatuan","jumlahBeli","uangKonsumen"].forEach(function(id) {
    var el = document.getElementById(id);
    if (el) el.value = "";
  });
  document.getElementById("form-input").classList.remove("hidden");
  document.getElementById("form-bayar").classList.add("hidden");
  document.getElementById("form-struk").classList.add("hidden");
  clearErr("err-input"); clearErr("err-bayar");
  setStep(1);
}

// Menyelesaikan sesi transaksi dan memunculkan ucapan terima kasih
function selesai() {
  document.getElementById("main-card").innerHTML =
    "<div style='text-align:center; padding: 40px 0;'>" +
    "<div style='font-size:2rem; margin-bottom:16px'>✓</div>" +
    "<div style='font-family:Space Mono,monospace; color:var(--accent2); letter-spacing:2px'>TERIMA KASIH</div>" +
    "<div style='color:var(--muted); font-size:0.82rem; margin-top:8px'>Sampai jumpa di ZHIDO LARIS!</div>" +
    "</div>";
}