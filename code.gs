/**
 * ============================================================================
 * PMBM ONLINE MA RAUDLATUT THOLIBIN 2026 / TP 2027/2028
 * FILE 1 DARI 2: code.gs (Backend Google Apps Script)
 * ============================================================================
 * Madrasah Aliyah Raudlatut Tholibin Pakis Tayu Pati
 * Sistem Penerimaan Murid Baru Madrasah (PMBM) Terpadu
 * Otomatisasi Google Sheets & Google Drive PDF Generator
 * ============================================================================
 */

/**
 * Endpoint utama Web App Google Apps Script
 */
function doGet(e) {
  // 1. Endpoint API Sinkronisasi & Export Excel untuk Frontend
  if (e && e.parameter) {
    if (e.parameter.action === "getData") {
      var dataResult = getDataPendaftar();
      return ContentService.createTextOutput(JSON.stringify(dataResult))
        .setMimeType(ContentService.MimeType.JSON);
    }
    if (e.parameter.action === "getInfo") {
      var infoResult = getSpreadsheetInfo();
      return ContentService.createTextOutput(JSON.stringify(infoResult))
        .setMimeType(ContentService.MimeType.JSON);
    }
    if (e.parameter.action === "exportExcel") {
      var info = getSpreadsheetInfo();
      if (info && info.excelDownloadUrl) {
        return HtmlService.createHtmlOutput(
          "<script>window.location.href='" + info.excelDownloadUrl + "';</script>" +
          "<div style='font-family:sans-serif;text-align:center;padding:40px;'>" +
          "<h2>Sedang Mengunduh Excel...</h2>" +
          "<p>Jika unduhan belum dimulai otomatis, <a href='" + info.excelDownloadUrl + "'>klik di sini</a>.</p>" +
          "</div>"
        );
      }
    }
  }

  // 2. Render Template Halaman Web PMBM Online
  var templateCandidates = [
    "index",
    "index.html",
    "Index",
    "Index.html",
    "gas_index",
    "gas_index.html",
    "pmbm",
    "PMBM"
  ];

  for (var i = 0; i < templateCandidates.length; i++) {
    try {
      return HtmlService.createHtmlOutputFromFile(templateCandidates[i])
        .setTitle("PMBM Online MA Raudlatut Tholibin 2026/2027")
        .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
        .addMetaTag("viewport", "width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no");
    } catch (eCandidate) {
      // lanjut cari kandidat nama file HTML lainnya
    }
  }

  // Tampilan darurat informatif jika file HTML belum dibuat di editor
  return HtmlService.createHtmlOutput(
    "<!DOCTYPE html><html><head><meta charset='UTF-8'><meta name='viewport' content='width=device-width, initial-scale=1.0'>" +
    "<title>Petunjuk Setup PMBM Apps Script</title>" +
    "<style>" +
    "  body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #0c2217; color: #ffffff; padding: 20px; display: flex; justify-content: center; align-items: center; min-height: 100vh; margin: 0; }" +
    "  .box { background: rgba(255, 255, 255, 0.08); border: 2px solid #2E8B57; border-radius: 20px; padding: 28px 24px; max-width: 580px; width: 100%; box-shadow: 0 20px 40px rgba(0,0,0,0.5); backdrop-filter: blur(12px); }" +
    "  h2 { color: #86efac; font-size: 20px; margin-top: 0; margin-bottom: 10px; display: flex; align-items: center; gap: 8px; }" +
    "  p { color: #d1fae5; font-size: 14px; line-height: 1.6; margin-bottom: 14px; }" +
    "  .step { background: rgba(0,0,0,0.3); border-left: 4px solid #3CB371; padding: 12px 14px; border-radius: 8px; margin-bottom: 12px; font-size: 13px; color: #ecfdf5; line-height: 1.5; }" +
    "  .step b { color: #86efac; }" +
    "  code { background: #1e3a2b; color: #a7f3d0; padding: 2px 6px; border-radius: 4px; font-family: monospace; font-size: 12px; }" +
    "  .warning { background: rgba(239, 68, 68, 0.2); border: 1px solid #ef4444; color: #fecaca; padding: 10px 14px; border-radius: 8px; font-size: 12px; margin-top: 14px; }" +
    "</style></head><body>" +
    "<div class='box'>" +
    "  <h2>⚠️ File HTML Belum Ditemukan di Apps Script</h2>" +
    "  <p>Backend <code>code.gs</code> sudah aktif, namun file HTML tampilan formulir belum dibuat di editor Apps Script.</p>" +
    "  <div class='step'><b>Langkah 1:</b> Di editor Apps Script sebelah kiri samping tulisan <b>Files</b>, klik tanda <b>+</b> lalu pilih <b>HTML</b>.</div>" +
    "  <div class='step'><b>Langkah 2:</b> Beri nama file tepat: <code>index</code> (cukup ketik <b>index</b> saja, tanpa .html).</div>" +
    "  <div class='step'><b>Langkah 3:</b> Hapus semua teks bawaan di file <code>index</code> tersebut, lalu tempel kode dari tab <b>2. index.html</b> di web aplikasi PMBM. Simpan (Ctrl+S).</div>" +
    "  <div class='step'><b>Langkah 4:</b> Klik <b>Deploy</b> &gt; <b>Manage deployments</b> &gt; ikon pensil (Edit) &gt; pilih versi <b>New version</b> &gt; klik <b>Deploy</b>.</div>" +
    "  <div class='warning'><b>Catatan:</b> Jangan salin file <code>index.html</code> dari root Vite yang ada tulisan <code>src/main.tsx</code> karena itu khusus React lokal. Salinlah kode dari tab <b>2. index.html</b>.</div>" +
    "</div></body></html>"
  );
}

/**
 * 1 & 2. Mendapatkan / Membuat Sheet1 pada Spreadsheet yang aktif
 * WAJIB: SpreadsheetApp.getActiveSpreadsheet() dengan fallback Drive otomatis jika script mandiri
 */
function getOrCreateSheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) {
    // Fallback otomatis jika skrip dibuat mandiri di script.google.com bukan dari menu Ekstensi Sheet
    var sheetNameTarget = "PMBM MA Raudlatut Tholibin 2026";
    var existingFiles = DriveApp.getFilesByName(sheetNameTarget);
    if (existingFiles.hasNext()) {
      ss = SpreadsheetApp.open(existingFiles.next());
    } else {
      ss = SpreadsheetApp.create(sheetNameTarget);
    }
  }
  
  var sheet = ss.getSheetByName("Sheet1");
  if (!sheet) {
    sheet = ss.insertSheet("Sheet1");
  }
  
  // Jika Sheet1 masih kosong, otomatis buat Header Kolom Lengkap
  if (sheet.getLastRow() === 0) {
    var headers = [
      "Waktu Pendaftaran",
      "Nomor Registrasi",
      "Nama Lengkap",
      "Jenis Kelamin",
      "Tempat Lahir",
      "Tanggal Lahir",
      "Alamat Lengkap",
      "Anak Ke",
      "Status Keluarga",
      "Tinggal Bersama",
      "NISN",
      "Asal Sekolah",
      "Nama Ayah",
      "TTL Ayah",
      "Pendidikan Ayah",
      "Pekerjaan Ayah",
      "Penghasilan Ayah",
      "Alamat Ayah",
      "Nama Ibu Kandung",
      "TTL Ibu",
      "Pendidikan Ibu",
      "Pekerjaan Ibu",
      "Penghasilan Ibu",
      "Alamat Ibu",
      "Nama Wali",
      "TTL Wali",
      "Pendidikan Wali",
      "Pekerjaan Wali",
      "Penghasilan Wali",
      "Alamat Wali",
      "Link Pasfoto Peserta",
      "Link Bukti PDF Pendaftaran"
    ];
    
    sheet.appendRow(headers);
    var headerRange = sheet.getRange(1, 1, 1, headers.length);
    headerRange.setBackground("#2E8B57"); // Hijau Emerald
    headerRange.setFontColor("#FFFFFF");  // Teks Putih
    headerRange.setFontWeight("bold");
    headerRange.setHorizontalAlignment("center");
    headerRange.setVerticalAlignment("middle");
    sheet.setRowHeight(1, 38);
    sheet.setFrozenRows(1);
    
    // Auto-fit kolom penting
    for (var i = 1; i <= headers.length; i++) {
      sheet.autoResizeColumn(i);
    }
  }
  
  return sheet;
}

/**
 * 4. Mendapatkan / Membuat Folder 'PMBM' di Google Drive secara otomatis
 */
function getOrCreateFolderPMBM() {
  var folderName = "PMBM";
  var folders = DriveApp.getFoldersByName(folderName);
  if (folders.hasNext()) {
    return folders.next();
  } else {
    return DriveApp.createFolder(folderName);
  }
}

/**
 * Mendapatkan Nomor Registrasi otomatis: PMBM-2026-0001
 * Bertambah otomatis sesuai baris data yang ada
 */
function getNomorRegistrasi() {
  try {
    var sheet = getOrCreateSheet();
    var lastRow = sheet.getLastRow();
    // Baris 1 adalah header, nomor urut dimulai dari lastRow
    var urutan = lastRow < 1 ? 1 : lastRow;
    var formattedNumber = ("0000" + urutan).slice(-4);
    return "PMBM-2026-" + formattedNumber;
  } catch (err) {
    // Fallback jika spreadsheet baru dibuat
    var fallbackNum = ("0000" + (Math.floor(Math.random() * 900) + 1)).slice(-4);
    return "PMBM-2026-" + fallbackNum;
  }
}

/**
 * Fungsi untuk membuat Bukti Pendaftaran PDF
 * Dibuat langsung dari string HTML tanpa template eksternal
 */
function buatPDF(data, fotoUrl, folder) {
  try {
    var formattedDate = Utilities.formatDate(new Date(), "Asia/Jakarta", "dd MMMM yyyy, HH:mm 'WIB'");
    var fotoHtml = fotoUrl 
      ? '<img src="' + fotoUrl + '" style="width:120px;height:150px;object-fit:cover;border:2px solid #2E8B57;border-radius:6px;display:block;margin:0 auto;" />'
      : '<div style="width:120px;height:150px;border:2px dashed #3CB371;border-radius:6px;display:flex;align-items:center;justify-content:center;text-align:center;font-size:11px;color:#6b7280;margin:0 auto;line-height:150px;">Pasfoto 3x4</div>';

    var htmlString = '<!DOCTYPE html>' +
      '<html><head><meta charset="UTF-8">' +
      '<style>' +
      '  body { font-family: "Segoe UI", Arial, sans-serif; color: #1F2937; margin: 0; padding: 24px; font-size: 13px; line-height: 1.5; }' +
      '  .kop { text-align: center; border-bottom: 3px double #2E8B57; padding-bottom: 12px; margin-bottom: 18px; }' +
      '  .kop h2 { margin: 0; font-size: 15px; color: #2E8B57; text-transform: uppercase; font-weight: 800; letter-spacing: 0.5px; }' +
      '  .kop h1 { margin: 4px 0; font-size: 19px; color: #111827; text-transform: uppercase; font-weight: 800; }' +
      '  .kop p { margin: 2px 0; font-size: 12px; color: #4B5563; }' +
      '  .reg-badge { background-color: #2E8B57; color: #FFFFFF; padding: 8px 16px; border-radius: 6px; font-weight: bold; font-size: 14px; display: inline-block; margin: 10px 0 16px 0; letter-spacing: 1px; }' +
      '  .main-table { width: 100%; border-collapse: collapse; margin-top: 10px; }' +
      '  .section-title { background: #f0fdf4; color: #2E8B57; font-weight: bold; padding: 6px 10px; border-left: 4px solid #2E8B57; font-size: 13px; margin-top: 14px; margin-bottom: 6px; }' +
      '  table.data-grid { width: 100%; border-collapse: collapse; margin-bottom: 10px; }' +
      '  table.data-grid td { padding: 5px 8px; border-bottom: 1px solid #E5E7EB; vertical-align: top; }' +
      '  table.data-grid td.label { width: 32%; color: #4B5563; font-weight: 600; }' +
      '  table.data-grid td.colon { width: 3%; text-align: center; }' +
      '  table.data-grid td.val { width: 65%; color: #111827; font-weight: 500; }' +
      '  .footer-sign { width: 100%; margin-top: 24px; border-collapse: collapse; }' +
      '  .footer-sign td { vertical-align: top; text-align: center; width: 50%; font-size: 12px; }' +
      '  .qrcode-box { border: 1px solid #D1D5DB; padding: 8px; display: inline-block; border-radius: 4px; font-size: 10px; color: #6B7280; }' +
      '</style>' +
      '</head><body>' +
      
      '<div class="kop">' +
      '  <h2>BUKTI PENDAFTARAN PENERIMAAN MURID BARU MADRASAH (PMBM) TAHUN AJARAN 2027/2028</h2>' +
      '  <h1>MADRASAH ALIYAH RAUDLATUT THOLIBIN PAKIS TAYU PATI</h1>' +
      '  <p>Alamat: Jl. Raya Tayu - Juwana Km. 5 Pakis, Kec. Tayu, Kab. Pati, Jawa Tengah</p>' +
      '  <p>Website / Email: ma.raudlatuttholibin.tayupati@gmail.com | Telp: (0295) PMBM-ONLINE</p>' +
      '</div>' +

      '<div style="text-align: center;">' +
      '  <div class="reg-badge">NOMOR REGISTRASI: ' + data.noRegistrasi + '</div>' +
      '</div>' +

      '<table class="main-table">' +
      '  <tr>' +
      '    <td style="width: 72%; vertical-align: top; padding-right: 15px;">' +
      '      <div class="section-title">A. IDENTITAS PESERTA DIDIK</div>' +
      '      <table class="data-grid">' +
      '        <tr><td class="label">Nama Lengkap</td><td class="colon">:</td><td class="val">' + (data.namaLengkap || '-') + '</td></tr>' +
      '        <tr><td class="label">NISN</td><td class="colon">:</td><td class="val">' + (data.nisn || '-') + '</td></tr>' +
      '        <tr><td class="label">Jenis Kelamin</td><td class="colon">:</td><td class="val">' + (data.jenisKelamin || '-') + '</td></tr>' +
      '        <tr><td class="label">Tempat, Tgl Lahir</td><td class="colon">:</td><td class="val">' + (data.tempatLahir || '-') + ', ' + (data.tanggalLahir || '-') + '</td></tr>' +
      '        <tr><td class="label">Alamat Lengkap</td><td class="colon">:</td><td class="val">' + (data.alamat || '-') + '</td></tr>' +
      '        <tr><td class="label">Anak Ke / Status</td><td class="colon">:</td><td class="val">' + (data.anakKe || '-') + ' / ' + (data.statusKeluarga || '-') + '</td></tr>' +
      '        <tr><td class="label">Tinggal Bersama</td><td class="colon">:</td><td class="val">' + (data.tinggalBersama || '-') + '</td></tr>' +
      '      </table>' +

      '      <div class="section-title">B. LATAR BELAKANG PENDIDIKAN</div>' +
      '      <table class="data-grid">' +
      '        <tr><td class="label">Nama Sekolah Asal</td><td class="colon">:</td><td class="val">' + (data.sekolahAsal || '-') + '</td></tr>' +
      '      </table>' +

      '      <div class="section-title">C. BIODATA ORANG TUA / WALI</div>' +
      '      <table class="data-grid">' +
      '        <tr><td class="label">Nama Ayah</td><td class="colon">:</td><td class="val">' + (data.namaAyah || '-') + ' (' + (data.pekerjaanAyah || '-') + ')</td></tr>' +
      '        <tr><td class="label">Nama Ibu Kandung</td><td class="colon">:</td><td class="val">' + (data.namaIbu || '-') + ' (' + (data.pekerjaanIbu || '-') + ')</td></tr>' +
      '        <tr><td class="label">Nama Wali</td><td class="colon">:</td><td class="val">' + (data.namaWali ? data.namaWali + ' (' + (data.pekerjaanWali || '-') + ')' : '-') + '</td></tr>' +
      '      </table>' +
      '    </td>' +
      '    <td style="width: 28%; vertical-align: top; text-align: center;">' +
      '      <div style="padding: 10px; background: #fafafa; border: 1px solid #e5e7eb; border-radius: 8px;">' +
      '        <div style="font-weight: 600; font-size: 11px; margin-bottom: 8px; color: #374151;">PASFOTO PESERTA</div>' +
               fotoHtml +
      '        <div style="margin-top: 14px;" class="qrcode-box">' +
      '          <div style="font-weight: bold; color: #2E8B57;">TERDAFTAR RESMI</div>' +
      '          <div style="font-size: 9px; margin-top: 2px;">' + formattedDate + '</div>' +
      '        </div>' +
      '      </div>' +
      '    </td>' +
      '  </tr>' +
      '</table>' +

      '<table class="footer-sign">' +
      '  <tr>' +
      '    <td>' +
      '      <p>Calon Murid / Orang Tua</p>' +
      '      <div style="height: 60px;"></div>' +
      '      <p><b>( ' + (data.namaLengkap || '.......................') + ' )</b></p>' +
      '    </td>' +
      '    <td>' +
      '      <p>Pakis - Tayu, ' + Utilities.formatDate(new Date(), "Asia/Jakarta", "dd MMMM yyyy") + '</p>' +
      '      <p>Panitia PMBM MA Raudlatut Tholibin</p>' +
      '      <div style="height: 45px;"></div>' +
      '      <p><b style="color: #2E8B57;">( PANITIA PMBM 2026/2027 )</b></p>' +
      '    </td>' +
      '  </tr>' +
      '</table>' +

      '<div style="margin-top: 20px; padding: 8px 12px; background: #f9fafb; border-left: 3px solid #3CB371; font-size: 11px; color: #4B5563;">' +
      '  <b>Catatan Penting:</b> Harap cetak bukti pendaftaran PMBM ini dan bawa saat verifikasi berkas/pembagian seragam di Madrasah Aliyah Raudlatut Tholibin Pakis Tayu Pati.' +
      '</div>' +

      '</body></html>';

    // Konversi string HTML ke Blob PDF
    var htmlBlob = Utilities.newBlob(htmlString, "text/html", "bukti.html");
    var pdfBlob = htmlBlob.getAs("application/pdf").setName("Bukti_PMBM_" + data.noRegistrasi + "_" + data.namaLengkap.replace(/\s+/g, "_") + ".pdf");
    
    // Simpan ke folder PMBM
    var pdfFile = folder.createFile(pdfBlob);
    pdfFile.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    
    return {
      success: true,
      fileId: pdfFile.getId(),
      url: pdfFile.getUrl(),
      downloadUrl: "https://drive.google.com/uc?export=download&id=" + pdfFile.getId()
    };
  } catch (err) {
    Logger.log("Error buatPDF: " + err.toString());
    return {
      success: false,
      error: err.toString(),
      url: "#",
      downloadUrl: "#"
    };
  }
}

/**
 * 5. Fungsi Utama simpanData
 * Menyimpan data ke Sheet1, upload foto ke folder PMBM, dan membuat PDF bukti pendaftaran
 */
function simpanData(formData) {
  try {
    if (!formData || !formData.namaLengkap) {
      throw new Error("Data pendaftaran tidak lengkap! Nama lengkap wajib diisi.");
    }
    
    // Pastikan folder PMBM ada
    var folder = getOrCreateFolderPMBM();
    
    // Pastikan Sheet1 ada & dapatkan nomor registrasi
    var sheet = getOrCreateSheet();
    var noRegistrasi = formData.noRegistrasi || getNomorRegistrasi();
    formData.noRegistrasi = noRegistrasi;

    // 1. Simpan Foto Peserta jika dilampirkan (Base64)
    var linkFoto = "-";
    if (formData.fotoBase64 && formData.fotoBase64.indexOf("base64,") !== -1) {
      try {
        var base64Data = formData.fotoBase64.split("base64,")[1];
        var contentType = formData.fotoMime || "image/jpeg";
        var fileExtension = contentType.indexOf("png") !== -1 ? ".png" : ".jpg";
        var decodedBytes = Utilities.base64Decode(base64Data);
        var fotoBlob = Utilities.newBlob(decodedBytes, contentType, "Foto_" + noRegistrasi + "_" + formData.namaLengkap.replace(/\s+/g, "_") + fileExtension);
        
        var fotoFile = folder.createFile(fotoBlob);
        fotoFile.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
        linkFoto = fotoFile.getUrl();
      } catch (errFoto) {
        Logger.log("Peringatan upload foto: " + errFoto.toString());
        linkFoto = "Gagal simpan foto: " + errFoto.message;
      }
    }

    // 2. Generate PDF Bukti Pendaftaran otomatis di folder PMBM
    var pdfResult = buatPDF(formData, (linkFoto.indexOf("http") === 0 ? linkFoto : null), folder);
    var linkPDF = pdfResult.success ? pdfResult.url : ("Gagal buat PDF: " + pdfResult.error);

    // 3. Masukkan Baris ke Sheet1
    var timestamp = Utilities.formatDate(new Date(), "Asia/Jakarta", "yyyy-MM-dd HH:mm:ss");
    var rowData = [
      timestamp,
      noRegistrasi,
      formData.namaLengkap || "",
      formData.jenisKelamin || "",
      formData.tempatLahir || "",
      formData.tanggalLahir || "",
      formData.alamat || "",
      formData.anakKe || "",
      formData.statusKeluarga || "",
      formData.tinggalBersama || "",
      formData.nisn || "",
      formData.sekolahAsal || "",
      formData.namaAyah || "",
      formData.ttlAyah || "",
      formData.pendidikanAyah || "",
      formData.pekerjaanAyah || "",
      formData.penghasilanAyah || "",
      formData.alamatAyah || "",
      formData.namaIbu || "",
      formData.ttlIbu || "",
      formData.pendidikanIbu || "",
      formData.pekerjaanIbu || "",
      formData.penghasilanIbu || "",
      formData.alamatIbu || "",
      formData.namaWali || "",
      formData.ttlWali || "",
      formData.pendidikanWali || "",
      formData.pekerjaanWali || "",
      formData.penghasilanWali || "",
      formData.alamatWali || "",
      linkFoto,
      linkPDF
    ];

    sheet.appendRow(rowData);

    return {
      status: "success",
      message: "Alhamdulillah! Data pendaftaran PMBM berhasil disimpan.",
      noRegistrasi: noRegistrasi,
      namaLengkap: formData.namaLengkap,
      pdfUrl: pdfResult.url || "#",
      pdfDownloadUrl: pdfResult.downloadUrl || pdfResult.url || "#",
      fotoUrl: linkFoto
    };
  } catch (error) {
    Logger.log("Error simpanData: " + error.toString());
    return {
      status: "error",
      message: "Terjadi kesalahan sistem saat menyimpan data: " + error.toString()
    };
  }
}

/**
 * 6. Endpoint POST untuk menerima data dari formulir eksternal / frontend fetch
 */
function doPost(e) {
  try {
    var postData;
    if (e.postData && e.postData.contents) {
      postData = JSON.parse(e.postData.contents);
    } else if (e.parameter) {
      postData = e.parameter;
    } else {
      throw new Error("Payload request kosong!");
    }

    var result = simpanData(postData);
    return ContentService.createTextOutput(JSON.stringify(result))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({
      status: "error",
      message: err.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * 7. Fungsi Sinkronisasi: Membaca seluruh data pendaftar dari Sheet1
 */
function getDataPendaftar() {
  try {
    var sheet = getOrCreateSheet();
    var lastRow = sheet.getLastRow();
    var lastCol = sheet.getLastColumn();
    if (lastRow <= 1) {
      return { status: "success", count: 0, data: [] };
    }

    var values = sheet.getRange(2, 1, lastRow - 1, lastCol).getValues();
    var results = [];
    for (var i = 0; i < values.length; i++) {
      var row = values[i];
      results.push({
        timestamp: row[0] ? (row[0] instanceof Date ? Utilities.formatDate(row[0], "Asia/Jakarta", "yyyy-MM-dd HH:mm:ss") : String(row[0])) : "",
        noRegistrasi: row[1] || "",
        namaLengkap: row[2] || "",
        jenisKelamin: row[3] || "",
        tempatLahir: row[4] || "",
        tanggalLahir: row[5] ? (row[5] instanceof Date ? Utilities.formatDate(row[5], "Asia/Jakarta", "yyyy-MM-dd") : String(row[5])) : "",
        alamat: row[6] || "",
        anakKe: row[7] || "",
        statusKeluarga: row[8] || "",
        tinggalBersama: row[9] || "",
        nisn: row[10] || "",
        sekolahAsal: row[11] || "",
        namaAyah: row[12] || "",
        ttlAyah: row[13] || "",
        pendidikanAyah: row[14] || "",
        pekerjaanAyah: row[15] || "",
        penghasilanAyah: row[16] || "",
        alamatAyah: row[17] || "",
        namaIbu: row[18] || "",
        ttlIbu: row[19] || "",
        pendidikanIbu: row[20] || "",
        pekerjaanIbu: row[21] || "",
        penghasilanIbu: row[22] || "",
        alamatIbu: row[23] || "",
        namaWali: row[24] || "",
        ttlWali: row[25] || "",
        pendidikanWali: row[26] || "",
        pekerjaanWali: row[27] || "",
        penghasilanWali: row[28] || "",
        alamatWali: row[29] || "",
        linkFoto: row[30] || "",
        linkPDF: row[31] || ""
      });
    }

    return {
      status: "success",
      count: results.length,
      data: results
    };
  } catch (err) {
    Logger.log("Error getDataPendaftar: " + err.toString());
    return {
      status: "error",
      message: err.toString(),
      data: []
    };
  }
}

/**
 * 8. Fungsi Informasi Spreadsheet & Link Download Excel (.xlsx) Resmi
 */
function getSpreadsheetInfo() {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    if (!ss) {
      var files = DriveApp.getFilesByName("PMBM MA Raudlatut Tholibin 2026");
      if (files.hasNext()) {
        ss = SpreadsheetApp.open(files.next());
      }
    }

    if (ss) {
      var ssId = ss.getId();
      return {
        status: "success",
        name: ss.getName(),
        url: ss.getUrl(),
        id: ssId,
        excelDownloadUrl: "https://docs.google.com/spreadsheets/d/" + ssId + "/export?format=xlsx",
        csvDownloadUrl: "https://docs.google.com/spreadsheets/d/" + ssId + "/export?format=csv"
      };
    }

    return {
      status: "error",
      message: "Spreadsheet belum terhubung."
    };
  } catch (e) {
    return {
      status: "error",
      message: e.toString()
    };
  }
}
