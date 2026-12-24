/**
 * Generator PDF Bukti Pendaftaran Resmi PMBM MA Raudlatut Tholibin
 * Dibuat menggunakan jsPDF untuk menghasilkan dokumen siap cetak/arsip sekolah
 */
import { jsPDF } from 'jspdf';

export interface RegistrationData {
  noRegistrasi: string;
  namaLengkap: string;
  nisn: string;
  jenisKelamin: string;
  tempatLahir: string;
  tanggalLahir: string;
  alamat: string;
  anakKe?: string;
  statusKeluarga?: string;
  tinggalBersama?: string;
  sekolahAsal: string;
  namaAyah: string;
  ttlAyah?: string;
  pendidikanAyah?: string;
  pekerjaanAyah: string;
  penghasilanAyah?: string;
  alamatAyah?: string;
  namaIbu: string;
  ttlIbu?: string;
  pendidikanIbu?: string;
  pekerjaanIbu: string;
  penghasilanIbu?: string;
  alamatIbu?: string;
  namaWali?: string;
  ttlWali?: string;
  pendidikanWali?: string;
  pekerjaanWali?: string;
  penghasilanWali?: string;
  alamatWali?: string;
  fotoBase64?: string;
  tanggalDaftar?: string;
}

export interface SchoolConfig {
  tagline: string;
  judulUtama: string;
  namaMadrasah: string;
  alamatMadrasah: string;
  emailKontak: string;
  prefixReg: string;
  logoUrl: string;
  backgroundUrl: string;
  brosur1Url: string;
  brosur2Url: string;
  gasWebAppUrl?: string;
  spreadsheetUrl?: string;
}

export const DEFAULT_SCHOOL_CONFIG: SchoolConfig = {
  tagline: 'PENERIMAAN MURID BARU MADRASAH (PMBM)',
  judulUtama: 'PENDAFTARAN PENERIMAAN MURID BARU TAHUN PELAJARAN 2027/2028',
  namaMadrasah: 'MADRASAH ALIYAH RAUDLATUT THOLIBIN PAKIS TAYU PATI',
  alamatMadrasah: 'Jl. Raya Tayu - Juwana Km. 5 Pakis, Kec. Tayu, Kab. Pati, Jawa Tengah (Kode Pos: 59155)',
  emailKontak: 'ma.raudlatuttholibin.tayupati@gmail.com',
  prefixReg: 'PMBM-2026-',
  logoUrl: 'https://i.ibb.co.com/Qvm9d1P5/Whats-App-Image-2026-04-24-at-10-54-34.jpg',
  backgroundUrl: 'https://i.ibb.co.com/YFWd2VN9/8bb3235ec96d2966437a923b9c691bf9.webp',
  brosur1Url: 'https://i.ibb.co.com/Wvp2rySp/brosur.jpg',
  brosur2Url: 'https://i.ibb.co.com/Wvp2rySp/brosur.jpg',
  gasWebAppUrl: '',
  spreadsheetUrl: '',
};

export function generateRegistrationPDF(data: RegistrationData, config: SchoolConfig = DEFAULT_SCHOOL_CONFIG): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth(); // 210mm
  const margin = 16;
  let currentY = 18;

  // 1. KOP SURAT MADRASAH
  // Header line double emerald
  doc.setDrawColor(46, 139, 87); // #2E8B57 Emerald
  doc.setLineWidth(1.2);
  doc.line(margin, 46, pageWidth - margin, 46);
  doc.setLineWidth(0.4);
  doc.line(margin, 48, pageWidth - margin, 48);

  // Judul Kop
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(46, 139, 87);
  doc.text('BUKTI PENDAFTARAN PENERIMAAN MURID BARU MADRASAH (PMBM) 2027/2028', pageWidth / 2, currentY, { align: 'center' });

  currentY += 7;
  doc.setFontSize(14);
  doc.setTextColor(17, 24, 39);
  doc.text(config.namaMadrasah, pageWidth / 2, currentY, { align: 'center' });

  currentY += 6;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(75, 85, 99);
  doc.text(`Alamat: ${config.alamatMadrasah}`, pageWidth / 2, currentY, { align: 'center' });

  currentY += 5;
  doc.setFontSize(8.5);
  doc.text(`Email: ${config.emailKontak} | Sistem Resmi PMBM Online 2026/2027`, pageWidth / 2, currentY, { align: 'center' });

  currentY = 56;

  // 2. NOMOR REGISTRASI BADGE
  doc.setFillColor(46, 139, 87);
  doc.roundedRect(pageWidth / 2 - 45, currentY, 90, 10, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(255, 255, 255);
  doc.text(`NOMOR REGISTRASI: ${data.noRegistrasi}`, pageWidth / 2, currentY + 6.8, { align: 'center' });

  currentY += 18;

  // 3. FOTO PESERTA (Kanan) & DATA POKOK (Kiri)
  const photoWidth = 32;
  const photoHeight = 42;
  const photoX = pageWidth - margin - photoWidth;
  const photoY = currentY;

  // Frame Pasfoto
  doc.setFillColor(249, 250, 251);
  doc.setDrawColor(46, 139, 87);
  doc.setLineWidth(0.6);
  doc.roundedRect(photoX, photoY, photoWidth, photoHeight, 2, 2, 'FD');

  if (data.fotoBase64) {
    try {
      doc.addImage(data.fotoBase64, 'JPEG', photoX + 1, photoY + 1, photoWidth - 2, photoHeight - 2);
    } catch {
      doc.setFontSize(8);
      doc.setTextColor(107, 114, 128);
      doc.text('PASFOTO', photoX + photoWidth / 2, photoY + 20, { align: 'center' });
      doc.text('3 x 4 CM', photoX + photoWidth / 2, photoY + 25, { align: 'center' });
    }
  } else {
    doc.setFontSize(8);
    doc.setTextColor(107, 114, 128);
    doc.text('PASFOTO', photoX + photoWidth / 2, photoY + 19, { align: 'center' });
    doc.text('3 x 4 CM', photoX + photoWidth / 2, photoY + 24, { align: 'center' });
  }

  // Label Box Foto
  doc.setFontSize(7.5);
  doc.setTextColor(46, 139, 87);
  doc.setFont('helvetica', 'bold');
  doc.text('VERIFIKASI FISIK', photoX + photoWidth / 2, photoY + photoHeight + 5, { align: 'center' });

  // 4. BAGIAN A: IDENTITAS PESERTA DIDIK
  const leftColWidth = 120;
  
  const drawSectionTitle = (title: string, yPos: number) => {
    doc.setFillColor(240, 253, 244);
    doc.setDrawColor(60, 179, 113);
    doc.setLineWidth(0.3);
    doc.rect(margin, yPos - 4.5, leftColWidth, 7, 'F');
    doc.setFillColor(46, 139, 87);
    doc.rect(margin, yPos - 4.5, 2.5, 7, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(46, 139, 87);
    doc.text(title, margin + 5, yPos);
    return yPos + 6;
  };

  currentY = drawSectionTitle('A. IDENTITAS PESERTA DIDIK', currentY);

  const drawRow = (label: string, val: string, yPos: number, maxW: number = leftColWidth) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(75, 85, 99);
    doc.text(label, margin + 2, yPos);
    doc.text(':', margin + 42, yPos);

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(17, 24, 39);
    
    const splitText = doc.splitTextToSize(val || '-', maxW - 46);
    doc.text(splitText, margin + 45, yPos);

    return yPos + (splitText.length > 1 ? splitText.length * 4 + 1 : 5.2);
  };

  currentY = drawRow('Nama Lengkap', data.namaLengkap, currentY);
  currentY = drawRow('NISN', data.nisn, currentY);
  currentY = drawRow('Jenis Kelamin', data.jenisKelamin, currentY);
  currentY = drawRow('Tempat, Tanggal Lahir', `${data.tempatLahir}, ${data.tanggalLahir}`, currentY);
  currentY = drawRow('Alamat Lengkap', data.alamat, currentY);
  currentY = drawRow('Anak Ke / Status', `${data.anakKe || '1'} / ${data.statusKeluarga || 'Anak Kandung'}`, currentY);
  currentY = drawRow('Tinggal Bersama', data.tinggalBersama || 'Orang Tua', currentY);

  currentY += 2;

  // 5. BAGIAN B: LATAR BELAKANG PENDIDIKAN
  const fullContentWidth = pageWidth - margin * 2;
  currentY = drawSectionTitle('B. LATAR BELAKANG PENDIDIKAN', currentY);
  currentY = drawRow('Nama Sekolah / MTs Asal', data.sekolahAsal, currentY, fullContentWidth);

  currentY += 2;

  // 6. BAGIAN C & D: ORANG TUA / WALI
  currentY = drawSectionTitle('C. BIODATA ORANG TUA & WALI', currentY);
  currentY = drawRow('Nama Ayah Kandung', `${data.namaAyah} (${data.pekerjaanAyah || 'Bekerja'})`, currentY, fullContentWidth);
  currentY = drawRow('Penghasilan Ayah', data.penghasilanAyah || '-', currentY, fullContentWidth);
  currentY = drawRow('Nama Ibu Kandung', `${data.namaIbu} (${data.pekerjaanIbu || 'Ibu Rumah Tangga'})`, currentY, fullContentWidth);
  currentY = drawRow('Penghasilan Ibu', data.penghasilanIbu || '-', currentY, fullContentWidth);
  if (data.namaWali) {
    currentY = drawRow('Nama Wali Murid', `${data.namaWali} (${data.pekerjaanWali || '-'})`, currentY, fullContentWidth);
  }

  currentY += 6;

  // 7. KOTAK INFORMASI / CATATAN
  doc.setFillColor(249, 250, 251);
  doc.setDrawColor(209, 213, 219);
  doc.setLineWidth(0.4);
  doc.roundedRect(margin, currentY, fullContentWidth, 14, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(46, 139, 87);
  doc.text('CATATAN PENTING & PERSYARATAN BERKAS PMBM:', margin + 4, currentY + 4.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(55, 65, 81);
  doc.text('1. Cetak Bukti Pendaftaran PMBM ini sebanyak 2 (dua) lembar.', margin + 4, currentY + 8.5);
  doc.text('2. Lampirkan fotokopi Kartu Keluarga, Akta Kelahiran, dan Surat Keterangan Lulus/Raport saat verifikasi berkas di madrasah.', margin + 4, currentY + 12);

  currentY += 22;

  // 8. TANDA TANGAN & PENGESAHAN
  const todayStr = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const signColWidth = fullContentWidth / 2;

  // Tanda Tangan Orang Tua / Siswa
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(55, 65, 81);
  doc.text('Calon Murid / Orang Tua,', margin + signColWidth / 2, currentY, { align: 'center' });

  // Tanda Tangan Panitia
  doc.text(`Pakis - Tayu, ${todayStr}`, margin + signColWidth + signColWidth / 2, currentY, { align: 'center' });
  doc.text(`Panitia PMBM ${config.namaMadrasah.includes('RAUDLATUT') ? 'MA Raudlatut Tholibin' : 'Madrasah'},`, margin + signColWidth + signColWidth / 2, currentY + 4.5, { align: 'center' });

  // Stempel Digital Box
  doc.setDrawColor(46, 139, 87);
  doc.setLineWidth(0.5);
  doc.roundedRect(margin + signColWidth + signColWidth / 2 - 25, currentY + 8, 50, 18, 2, 2, 'D');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(46, 139, 87);
  doc.text('STEMPEL DIGITAL', margin + signColWidth + signColWidth / 2, currentY + 15, { align: 'center' });
  doc.setFontSize(6.5);
  doc.text('PMBM 2026/2027 VALIDATED', margin + signColWidth + signColWidth / 2, currentY + 19, { align: 'center' });

  currentY += 32;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(17, 24, 39);
  doc.text(`( ${data.namaLengkap || '...........................................'} )`, margin + signColWidth / 2, currentY, { align: 'center' });
  doc.text('( PANITIA PMBM 2026/2027 )', margin + signColWidth + signColWidth / 2, currentY, { align: 'center' });

  // 9. FOOTER DOKUMEN
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(7);
  doc.setTextColor(156, 163, 175);
  doc.text(`Dokumen resmi ini dicetak secara otomatis melalui Sistem PMBM Online ${config.namaMadrasah} • ${data.noRegistrasi}`, pageWidth / 2, 288, { align: 'center' });

  // Save / Trigger Download
  const filename = `Bukti_PMBM_${data.noRegistrasi}_${data.namaLengkap.replace(/\s+/g, '_')}.pdf`;
  doc.save(filename);
}
