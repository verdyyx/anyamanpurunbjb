// ==== 1. Menu Hamburger (semua halaman) ====
const hamburger = document.getElementById("hamburger");
const menu = document.getElementById("menu");

if (hamburger && menu) {
    hamburger.addEventListener("click", function () {
        menu.classList.toggle("tampil");
    });
}

// ===== 2. Fungsi Format Rupiah =====
function formatRupiah(angka) {
    return "Rp" + Number(angka || 0).toLocaleString("id-ID");
}

// ===== 3. Hitung Total & Rincian Ongkir (pesan.html) =====
const form = document.getElementById("formPesan");

if (form) {
    const produk = document.getElementById("produk");
    const jumlah = document.getElementById("jumlah");
    const total = document.getElementById("total");
    const rincianTotal = document.getElementById("rincianTotal");
    const tanggalInput = document.getElementById("tanggal");

    // Batasi minimal tanggal di date picker ke besok
    if (tanggalInput) {
        const now = new Date();
        const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
        const yyyy = tomorrow.getFullYear();
        const mm = String(tomorrow.getMonth() + 1).padStart(2, "0");
        const dd = String(tomorrow.getDate()).padStart(2, "0");
        tanggalInput.min = `${yyyy}-${mm}-${dd}`;
    }

    function hitungRincian() {
        const harga = parseInt(produk.value, 10) || 0;
        const qty = parseInt(jumlah.value, 10) || 0;
        const subtotal = harga * qty;
        const ongkir = subtotal > 0 && subtotal < 100000 ? 10000 : 0;
        const totalBayar = subtotal + ongkir;

        if (total) {
            total.textContent = formatRupiah(totalBayar);
        }

        if (rincianTotal) {
            if (subtotal === 0) {
                rincianTotal.innerHTML =
                    "Subtotal: " + formatRupiah(0) +
                    " &middot; Ongkir: " + formatRupiah(0) +
                    " &middot; Total: <strong>" + formatRupiah(0) + "</strong>";
            } else {
                const ketOngkir = ongkir > 0
                    ? formatRupiah(ongkir) + " (subtotal di bawah Rp100.000)"
                    : "Gratis (subtotal minimal Rp100.000)";

                rincianTotal.innerHTML =
                    "Subtotal: " + formatRupiah(subtotal) +
                    " &middot; Ongkir: " + ketOngkir +
                    " &middot; Total: <strong>" + formatRupiah(totalBayar) + "</strong>";
            }
        }

        return { subtotal, ongkir, totalBayar };
    }

    produk.addEventListener("change", hitungRincian);
    jumlah.addEventListener("input", hitungRincian);
    hitungRincian();

    // ===== 4. Validasi, Ringkasan & Kirim ke WhatsApp =====
    form.addEventListener("submit", function (event) {
        event.preventDefault();

        const nama = document.getElementById("nama").value.trim();
        const waInput = document.getElementById("wa") || document.getElementById("WhatsApp");
        const wa = waInput ? waInput.value.trim() : "";
        const alamat = document.getElementById("alamat") ? document.getElementById("alamat").value.trim() : "-";
        const email = document.getElementById("email") ? document.getElementById("email").value.trim() : "-";
        const tanggalVal = tanggalInput ? tanggalInput.value : "";
        const bayarDipilih = document.querySelector('input[name="bayar"]:checked');
        const metodeBayar = bayarDipilih
            ? (bayarDipilih.value === "cod" ? "Bayar di Tempat (COD)" : "Transfer Bank")
            : "-";
        const pakaiKartu = document.getElementById("kartu") && document.getElementById("kartu").checked
            ? "Ya (Gratis)"
            : "Tidak";

        const error = document.getElementById("pesanError");
        const ringkasan = document.getElementById("ringkasan");

        // Validasi input
        if (nama.length < 3) {
            if (error) error.textContent = "Nama minimal 3 huruf.";
            return;
        }
        if (!/^08[0-9]{8,11}$/.test(wa)) {
            if (error) error.textContent = "Nomor WhatsApp harus diawali 08 dan berisi 10-13 angka.";
            return;
        }
        if (parseInt(produk.value, 10) <= 0) {
            if (error) error.textContent = "Silakan pilih produk terlebih dahulu.";
            return;
        }
        if (!tanggalVal) {
            if (error) error.textContent = "Silakan pilih tanggal pengantaran.";
            return;
        }

        const [thn, bln, hri] = tanggalVal.split("-").map(Number);
        const tanggalDipilih = new Date(thn, bln - 1, hri);
        const sekarang = new Date();
        const besok = new Date(sekarang.getFullYear(), sekarang.getMonth(), sekarang.getDate() + 1);

        if (tanggalDipilih < besok) {
            if (error) error.textContent = "Tanggal pengantaran minimal besok.";
            return;
        }

        if (error) error.textContent = "";

        // Hitung rincian & siapkan data pesan
        const { subtotal, ongkir, totalBayar } = hitungRincian();
        const namaProduk = produk.options[produk.selectedIndex].text.split(" - ")[0];
        const teksOngkir = ongkir > 0 ? formatRupiah(ongkir) : "Gratis (Rp0)";

        // Tampilkan ringkasan di halaman web
        if (ringkasan) {
            ringkasan.innerHTML =
                "<h3>Terima kasih, " + nama + "!</h3>" +
                "<p>Pesanan: " + jumlah.value + " x " + namaProduk + "</p>" +
                "<p>Subtotal: " + formatRupiah(subtotal) + " | Ongkir: " + teksOngkir + "</p>" +
                "<p>Total bayar: <strong>" + formatRupiah(totalBayar) + "</strong></p>" +
                "<p>Mengarahkan ke WhatsApp untuk mengirim pesanan...</p>";
            ringkasan.style.display = "block";
        }

        // Susun format pesan otomatis ke WhatsApp Admin (082250746645)
        const nomorAdmin = "6282250746645";
        const pesanWA =
            "Halo *Anyaman Khas Banjarbaru*, saya ingin memesan:\n\n" +
            "*Data Pemesan*\n" +
            "• Nama: " + nama + "\n" +
            "• No. WhatsApp: " + wa + "\n" +
            "• Email: " + email + "\n" +
            "• Alamat: " + alamat + "\n\n" +
            "*Detail Pesanan*\n" +
            "• Produk: " + namaProduk + "\n" +
            "• Jumlah: " + jumlah.value + " pcs\n" +
            "• Tanggal Antar: " + tanggalVal + "\n" +
            "• Pembayaran: " + metodeBayar + "\n" +
            "• Kartu Ucapan: " + pakaiKartu + "\n\n" +
            "*Rincian Biaya*\n" +
            "• Subtotal: " + formatRupiah(subtotal) + "\n" +
            "• Ongkir: " + teksOngkir + "\n" +
            "• *Total Bayar: " + formatRupiah(totalBayar) + "*\n\n" +
            "Mohon konfirmasi ketersediaan pesanan saya. Terima kasih!";

        const urlWA = "https://wa.me/" + nomorAdmin + "?text=" + encodeURIComponent(pesanWA);

        // Buka WhatsApp (tab baru)
        window.open(urlWA, "_blank");
    });
}

// ===== Tombol "↑ Ke Atas" =====
const btnKeAtas = document.getElementById("btnKeAtas");

if (btnKeAtas) {
    window.addEventListener("scroll", function () {
        if (window.scrollY > 300) {
            btnKeAtas.style.display = "block";
        } else {
            btnKeAtas.style.display = "none";
        }
    });

    btnKeAtas.addEventListener("click", function () {
        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    });
}

// ===== Toggle Light & Dark Mode =====
const toggleTema = document.getElementById("toggleTema");
const temaTersimpan = localStorage.getItem("tema");

// Terapkan tema tersimpan saat halaman dimuat
if (temaTersimpan === "dark") {
    document.documentElement.setAttribute("data-theme", "dark");
    if (toggleTema) toggleTema.innerHTML = "&#9728;"; // Ikon matahari
}

if (toggleTema) {
    toggleTema.addEventListener("click", function () {
        const isDark = document.documentElement.getAttribute("data-theme") === "dark";

        if (isDark) {
            document.documentElement.removeAttribute("data-theme");
            localStorage.setItem("tema", "light");
            toggleTema.innerHTML = "&#9790;"; // Ikon bulan
        } else {
            document.documentElement.setAttribute("data-theme", "dark");
            localStorage.setItem("tema", "dark");
            toggleTema.innerHTML = "&#9728;"; // Ikon matahari
        }
    });
}