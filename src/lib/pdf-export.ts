import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { XpertEvent, TeamMember } from './types';
import { formatDate, formatTime } from './utils';

const getSafeFilename = (title: string, prefix: string) => {
  const cleanTitle = title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // Eliminare diacritice
    .replace(/[^a-zA-Z0-9]/g, "_")  // Înlocuire caractere non-alfanumerice cu underscore
    .replace(/_+/g, "_")            // Colapsare multiple underscore
    .trim();
  
  return `${prefix}_${cleanTitle || 'Event'}.pdf`;
};

const normalizeText = (text: string): string => {
  if (!text) return "";
  return text
    .replace(/[ăâ]/g, 'a')
    .replace(/[ĂÂ]/g, 'A')
    .replace(/[î]/g, 'i')
    .replace(/[Î]/g, 'I')
    .replace(/[ș]/g, 's')
    .replace(/[Ș]/g, 'S')
    .replace(/[ț]/g, 't')
    .replace(/[Ț]/g, 'T');
};

const triggerDownload = (doc: jsPDF, filename: string) => {
  const blob = doc.output('blob');
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const exportClientSummary = (event: XpertEvent) => {
  try {
    const doc = new jsPDF();
    const themeBlue: [number, number, number] = [0, 191, 255]; // #00BFFF

    // Header
    doc.setFillColor(31, 41, 55); // Dark Gray
    doc.rect(0, 0, 210, 40, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.setFont('helvetica', 'bold');
    doc.text('XPERT AUDIO', 20, 25);
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('PREMIUM EVENTS PRODUCTION', 20, 32);

    // Event Title
    doc.setTextColor(31, 41, 55);
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text(normalizeText(event.title).toUpperCase(), 20, 60);
    
    // Underline
    doc.setDrawColor(themeBlue[0], themeBlue[1], themeBlue[2]);
    doc.setLineWidth(1);
    doc.line(20, 65, 60, 65);

    // Info Grid
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text('CLIENT:', 20, 80);
    doc.text('LOCATIE:', 20, 90);
    doc.text('DATA:', 20, 100);
    doc.text('INTERVAL ORAR:', 20, 110);

    doc.setTextColor(0, 0, 0);
    doc.setFont('helvetica', 'bold');
    doc.text(normalizeText(event.client), 60, 80);
    doc.text(normalizeText(event.location), 60, 90);
    doc.text(normalizeText(formatDate(event.startDate)), 60, 100);
    doc.text(`${formatTime(event.startDate)} - ${formatTime(event.endDate)}`, 60, 110);

    // Description
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(80, 80, 80);
    const description = normalizeText(event.description || "");
    const splitDescription = doc.splitTextToSize(description, 170);
    doc.text(splitDescription, 20, 130);

    // Footer
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text('Acest document reprezintă o confirmare a rezervării resurselor pentru evenimentul menționat.', 105, 280, { align: 'center' });
    doc.text('Xpert Audio Platform © 2026', 105, 285, { align: 'center' });

    triggerDownload(doc, getSafeFilename(event.title, "Sumar_Client"));
  } catch (error) {
    console.error("PDF Export Error:", error);
    throw error;
  }
};

export const exportTechnicalLoadout = (event: XpertEvent, allTeam: TeamMember[]) => {
  try {
    const doc = new jsPDF();
    const themeBlue: [number, number, number] = [0, 191, 255];

    // Header
    doc.setFillColor(0, 191, 255); // Electric Blue
    doc.rect(0, 0, 210, 30, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('LISTA INCARCARE TEHNICA (LOAD-OUT)', 20, 20);

    // Event Basics
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(12);
    doc.text(`EVENIMENT: ${normalizeText(event.title)}`, 20, 45);
    doc.text(`DATA: ${normalizeText(formatDate(event.startDate))}`, 20, 52);

    let teamStartY = 65;
    if (event.description) {
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.text('NOTE PRODUCTIE:', 20, 62);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(80, 80, 80);
      const description = normalizeText(event.description);
      const splitDescription = doc.splitTextToSize(description, 170);
      doc.text(splitDescription, 20, 68);
      
      const descHeight = splitDescription.length * 5;
      teamStartY = 68 + descHeight + 10;
    }

    // Team Section
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text('ECHIPA ALOCATA:', 20, teamStartY);
    
    const teamIds = event.team || [];
    const eventTeam = allTeam.filter(m => teamIds.includes(m.id));
    const teamData = eventTeam.map(m => [
      normalizeText(m.name), 
      normalizeText(m.role), 
      normalizeText(m.phone)
    ]);

    autoTable(doc, {
      startY: teamStartY + 5,
      head: [['Nume', 'Rol', 'Telefon']],
      body: teamData,
      theme: 'grid',
      headStyles: { fillColor: [31, 41, 55] },
      styles: { fontSize: 9 }
    });

interface jsPDFWithAutoTable extends jsPDF {
  lastAutoTable?: {
    finalY: number;
  };
}

    // Inventory Section
    const nextY = (doc as jsPDFWithAutoTable).lastAutoTable?.finalY 
      ? (doc as jsPDFWithAutoTable).lastAutoTable!.finalY + 15 
      : 100;
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text('ECHIPAMENT PENTRU INCARCARE:', 20, nextY);

    const inventoryData = (event.inventory || []).map(item => [
      normalizeText(item.name), 
      item.quantity, 
      ''
    ]);

    autoTable(doc, {
      startY: nextY + 5,
      head: [['Echipament', 'Cantitate', 'Verificat (OK)']],
      body: inventoryData,
      theme: 'striped',
      headStyles: { fillColor: themeBlue },
      styles: { fontSize: 9 }
    });

    triggerDownload(doc, getSafeFilename(event.title, "Loadout_Tehnic"));
  } catch (error) {
    console.error("PDF Technical Export Error:", error);
    throw error;
  }
};
