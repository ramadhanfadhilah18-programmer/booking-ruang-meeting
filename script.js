// Fadhilah Ramadhan
// Absen 13
// Website Booking Ruang Meeting

let dataBooking = JSON.parse(
    localStorage.getItem("dataBooking") || "[]"
);

const form = document.getElementById("formBooking");
const pesan = document.getElementById("pesan");

const sekarang = new Date();

const hariIni =
    sekarang.getFullYear() + "-" +
    String(sekarang.getMonth() + 1).padStart(2, "0") + "-" +
    String(sekarang.getDate()).padStart(2, "0");

document.getElementById("tanggal").min = hariIni;

function simpanData() {
    localStorage.setItem(
        "dataBooking",
        JSON.stringify(dataBooking)
    );
}

function tampilPesan(teks, status) {
    pesan.textContent = teks;
    pesan.className = status;
}

// Fungsi menampilkan data pemesanan
function tampilData(keyword = "") {

    const tabel = document.getElementById("tabelBooking");
    tabel.innerHTML = "";

    let nomor = 1;

    for (let i = 0; i < dataBooking.length; i++) {

        const data = dataBooking[i];

        const pencarian =
            (data.nama + " " + data.ruangan).toLowerCase();

        if (!pencarian.includes(keyword.toLowerCase())) {
            continue;
        }

        const baris = document.createElement("tr");

        const isi = [
            nomor++,
            data.nama,
            data.email,
            data.telepon,
            data.ruangan,
            data.tanggal,
            data.jam,
            data.keperluan
        ];

        for (const nilai of isi) {
            const kolom = document.createElement("td");
            kolom.textContent = nilai;
            baris.appendChild(kolom);
    }

    const kolomAksi = document.createElement("td");
    const tombol = document.createElement("button");

    tombol.textContent = "Hapus";
    tombol.className = "hapus";
    tombol.dataset.index = i;

    kolomAksi.appendChild(tombol);
    baris.appendChild(kolomAksi);
    tabel.appendChild(baris);
    }

    document.getElementById("jumlahData").textContent =
        "Total pemesanan: " + dataBooking.length;
}

// Proses pemesanan ruangan
form.addEventListener("submit", function(event) {

    event.preventDefault();

    const nama = document.getElementById("nama").value.trim();
    const email = document.getElementById("email").value.trim();
    const telepon = document.getElementById("telepon").value.trim();
    const ruangan = document.getElementById("pilihRuangan").value;
    const tanggal = document.getElementById("tanggal").value;
    const jam = document.getElementById("jam").value;
    const keperluan = document.getElementById("keperluan").value.trim();

    if (nama === "") {
        tampilPesan("Nama wajib diisi!", "error");
        return;
    }

    const formatEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!formatEmail.test(email)) {
        tampilPesan("Email tidak valid!", "error");
        return;
    }

    if (!/^[0-9]{10,13}$/.test(telepon)) {
        tampilPesan("Nomor telepon harus 10-13 digit!", "error");
        return;
    }

    if (!ruangan || !tanggal || !jam) {
        tampilPesan("Lengkapi pilihan jadwal!", "error");
        return;
    }

    if (tanggal < hariIni) {
        tampilPesan("Tanggal sudah lewat!", "error");
        return;
    }

    const bentrok = dataBooking.some(data =>
        data.ruangan === ruangan &&
        data.tanggal === tanggal &&
        data.jam === jam
    );

    if (bentrok) {
        tampilPesan("Jadwal sudah dipesan!", "error");
        return;
    }

    dataBooking.push({
        nama, email, telepon, ruangan,
        tanggal, jam, keperluan
    });

    simpanData();
    form.reset();
    document.getElementById("cari").value = "";
    tampilData();

    tampilPesan("Booking berhasil disimpan!", "sukses");
});

// Mengambil data ruangan dengan AJAX
function muatRuangan() {

    $("#statusAjax").text("Sedang memuat data...");

    $.ajax({
        url: "ruangan.json",
        method: "GET",
        dataType: "json",

        success: function(data) {

            $("#daftarRuangan").html("");

            $.each(data, function(index, ruang) {

                const kartu = $("<article>")
                    .addClass("kartu");

                kartu.append(
                    $("<h3>").text(ruang.nama),
                    $("<p>").text(
                        "Kapasitas: " + ruang.kapasitas + " orang"
                    ),
                    $("<p>").text(
                        "Fasilitas: " + ruang.fasilitas
                    ),
                    $("<p>").text(
                        "Operasional: " + ruang.jamOperasional
                    )
                );

                $("#daftarRuangan").append(kartu);
            });

            $("#statusAjax")
                .text("Data ruangan berhasil dimuat.")
                .attr("class", "sukses");
        },

        error: function() {
            $("#statusAjax")
                .text("Gagal memuat data ruangan.")
                .attr("class", "error");
        }
    });
}

// Tombol memuat data
$("#muatRuangan").click(function() {
    muatRuangan();
});

// Efek tampil dan sembunyikan
$("#toggleRuangan").click(function() {
    $("#daftarRuangan").slideToggle();
});

muatRuangan();

// Fitur pencarian data
$("#cari").keyup(function() {
    tampilData($(this).val());
});

// Fitur menghapus data
$("#tabelBooking").on("click", ".hapus", function() {

    const index = Number($(this).attr("data-index"));

    if (confirm("Yakin ingin menghapus pemesanan ini?")) {

        dataBooking.splice(index, 1);

        simpanData();

        $(this).closest("tr").remove();

        tampilData($("#cari").val());

        tampilPesan(
            "Data pemesanan berhasil dihapus!",
            "sukses"
        );
    }
});

// Menampilkan data saat website dibuka
tampilData();