import { jsPDF } from 'jspdf';
import type { Certificate } from '../types/index.ts';

export function downloadCertificatePdf(cert: Certificate): void {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  // Deep navy background
  doc.setFillColor(8, 14, 30);
  doc.rect(0, 0, pageWidth, pageHeight, 'F');

  // Outer purple & inner cyan frame lines
  doc.setDrawColor(124, 58, 237);
  doc.setLineWidth(3);
  doc.rect(24, 24, pageWidth - 48, pageHeight - 48);

  doc.setDrawColor(6, 182, 212);
  doc.setLineWidth(1);
  doc.rect(34, 34, pageWidth - 68, pageHeight - 68);

  // Header brand
  doc.setTextColor(6, 182, 212);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('SAIPRATAP AI INNOVATION', pageWidth / 2, 86, { align: 'center' });

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(34);
  doc.text('CERTIFICATE OF COMPLETION', pageWidth / 2, 145, { align: 'center' });

  doc.setTextColor(148, 163, 184);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(13);
  doc.text('THIS CREDENTIAL VERIFIES THAT', pageWidth / 2, 200, { align: 'center' });

  // Student name
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(28);
  doc.text(cert.studentName, pageWidth / 2, 246, { align: 'center' });

  // Divider line
  doc.setDrawColor(124, 58, 237);
  doc.setLineWidth(1.5);
  doc.line(pageWidth / 2 - 160, 265, pageWidth / 2 + 160, 265);

  doc.setTextColor(203, 213, 225);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(14);
  doc.text(
    'has successfully completed all published curriculum lessons, practical exercises,',
    pageWidth / 2,
    305,
    { align: 'center' }
  );
  doc.text('and assessments for the free open-access program:', pageWidth / 2, 326, {
    align: 'center',
  });

  // Course title
  doc.setTextColor(56, 189, 248);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(21);
  doc.text(cert.courseTitle, pageWidth / 2, 372, { align: 'center', maxWidth: pageWidth - 140 });

  // Verification metadata footer
  const formattedDate = new Date(cert.issuedAt).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  doc.setTextColor(148, 163, 184);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.text(`Issued On: ${formattedDate}`, 80, pageHeight - 95);
  doc.text(`Verification ID: ${cert.certificateCode}`, 80, pageHeight - 75);

  doc.text('Tuition Fee: INR 0 (Open Access)', pageWidth - 80, pageHeight - 95, {
    align: 'right',
  });
  doc.text('Academic Director · SAIPRATAP AI INNOVATION', pageWidth - 80, pageHeight - 75, {
    align: 'right',
  });

  doc.save(`${cert.certificateCode}-SAIPRATAP-AI.pdf`);
}

export function downloadStudySheetPdf(title: string, bodyText: string, courseTitle: string): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();

  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageWidth, 88, 'F');

  doc.setTextColor(56, 189, 248);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('SAIPRATAP AI INNOVATION · STUDY GUIDE', 48, 36);

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.text(courseTitle, 48, 62, { maxWidth: pageWidth - 96 });

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text(title, 48, 134, { maxWidth: pageWidth - 96 });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(12);
  const lines = doc.splitTextToSize(bodyText || 'Curriculum reference sheet.', pageWidth - 96);
  doc.text(lines, 48, 174);

  const safeFile = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40);
  doc.save(`${safeFile}-study-sheet.pdf`);
}
