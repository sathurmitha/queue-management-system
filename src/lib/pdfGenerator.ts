import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export const generateDailyReportPDF = (records: any[], reportTitle: string = "All Departments") => {
  const doc = new jsPDF();
  const dateStr = new Date().toLocaleDateString();

  doc.setFontSize(20);
  doc.text(`SmartQueue - Daily Operations Report`, 14, 22);
  
  doc.setFontSize(12);
  doc.setTextColor(100);
  doc.text(`Date: ${dateStr}`, 14, 30);
  doc.text(`Scope: ${reportTitle}`, 14, 36);
  doc.text(`Total Tokens Generated: ${records.length}`, 14, 42);

  const safeTitle = reportTitle.replace(/[^a-zA-Z0-9]/g, '_');

  if (records.length === 0) {
    doc.text("No records found for today.", 14, 56);
    doc.save(`Daily_Report_${safeTitle}_${dateStr.replace(/\//g, "-")}.pdf`);
    return;
  }

  // Group records by department
  const recordsByDept = records.reduce((acc: any, record: any) => {
    const deptName = record.department?.name || "Unknown Department";
    if (!acc[deptName]) acc[deptName] = [];
    acc[deptName].push(record);
    return acc;
  }, {});

  let startY = 50;

  Object.keys(recordsByDept).forEach((deptName, index) => {
    if (index > 0) {
      doc.addPage();
      startY = 20;
    }

    doc.setFontSize(16);
    doc.setTextColor(40);
    doc.text(`Department: ${deptName}`, 14, startY);
    
    doc.setFontSize(10);
    doc.text(`Total Tokens: ${recordsByDept[deptName].length}`, 14, startY + 6);

    const tableColumn = ["Token", "Client Name", "Phone Number", "Status", "Wait Time", "Created At"];
    const tableRows: any[] = [];

    recordsByDept[deptName].forEach((record: any) => {
      // Handle timestamp that might be a string (from GraphQL)
      const createdAtDate = new Date(isNaN(Number(record.createdAt)) ? record.createdAt : Number(record.createdAt));
      
      const rowData = [
        record.tokenNumber,
        record.user?.name || "N/A",
        record.user?.phoneNumber || "N/A",
        record.status,
        `${record.estimatedWaitTime} min`,
        createdAtDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      ];
      tableRows.push(rowData);
    });

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: startY + 12,
      theme: 'grid',
      styles: { fontSize: 9, cellPadding: 3 },
      headStyles: { fillColor: [255, 123, 139] }, // Using var(--color-primary-pink) RGB equivalent
    });
  });

  doc.save(`Daily_Report_${safeTitle}_${dateStr.replace(/\//g, "-")}.pdf`);
};
