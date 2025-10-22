// script.js

// Ambil elemen penting
const form = document.getElementById('absensiForm');
const namaInput = document.getElementById('nama');
const kelasInput = document.getElementById('kelas');
const tabelBody = document.querySelector('#tabelKehadiran tbody');
const filterTanggal = document.getElementById('filterTanggal');
const resetFilterBtn = document.getElementById('resetFilter');
const exportBtn = document.getElementById('exportExcel');
const hapusSemuaBtn = document.getElementById('hapusSemua');

let dataAbsensi = [];

// Fungsi simpan data ke localStorage
function simpanData() {
  localStorage.setItem('dataAbsensi', JSON.stringify(dataAbsensi));
}

// Fungsi load data dari localStorage
function loadData() {
  const data = localStorage.getItem('dataAbsensi');
  if (data) {
    dataAbsensi = JSON.parse(data);
  } else {
    dataAbsensi = [];
  }
}

// Fungsi render data ke tabel (dengan filter tanggal opsional)
function renderData(filterDate = '') {
  tabelBody.innerHTML = '';
  let filteredData = dataAbsensi;

  if (filterDate) {
    filteredData = dataAbsensi.filter(item => item.tanggal === filterDate);
  }

  filteredData.forEach((item, index) => {
    const tr = document.createElement('tr');

    tr.innerHTML = `
      <td>${index + 1}</td>
      <td>${item.nama}</td>
      <td>${item.kelas}</td>
      <td>${item.waktu}</td>
      <td>${item.tanggal}</td>
    `;

    tabelBody.appendChild(tr);
  });
}

// Event form submit
form.addEventListener('submit', (e) => {
  e.preventDefault();

  const nama = namaInput.value.trim();
  const kelas = kelasInput.value.trim();

  if (!nama || !kelas) return;

  const now = new Date();
  const waktu = now.toLocaleTimeString();
  const tanggal = now.toISOString().split('T')[0]; // format yyyy-mm-dd

  // Tambah data ke array
  dataAbsensi.push({ nama, kelas, waktu, tanggal });

  // Simpan ke localStorage
  simpanData();

  // Render ulang tabel
  renderData(filterTanggal.value);

  // Reset form
  form.reset();
});

// Event filter tanggal
filterTanggal.addEventListener('change', () => {
  renderData(filterTanggal.value);
});

// Event reset filter
resetFilterBtn.addEventListener('click', () => {
  filterTanggal.value = '';
  renderData();
});

// Export ke Excel
exportBtn.addEventListener('click', () => {
  if (dataAbsensi.length === 0) {
    alert('Data absensi kosong, tidak bisa diexport!');
    return;
  }

  // Buat worksheet dari dataAbsensi
  const worksheetData = dataAbsensi.map((item, index) => ({
    No: index + 1,
    Nama: item.nama,
    Kelas: item.kelas,
    Waktu: item.waktu,
    Tanggal: item.tanggal,
  }));

  const worksheet = XLSX.utils.json_to_sheet(worksheetData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Absensi');

  // Export file Excel
  XLSX.writeFile(workbook, 'absensi-anak.xlsx');
});

// Hapus semua data
hapusSemuaBtn.addEventListener('click', () => {
  if (confirm('Apakah kamu yakin ingin menghapus semua data?')) {
    dataAbsensi = [];
    simpanData();
    renderData();
  }
});

// Inisialisasi
loadData();
renderData();
