import ExcelJS from "exceljs";

/**
 * ส่งออกไฟล์ Excel (.xlsx) รูปแบบตารางรายสัปดาห์ตามต้นแบบ
 * คอลัมน์:
 * A: NO | B: ชื่อ สกุล | C-F: วันที่ (วันจันทร์ - วันพฤหัสบดี) | G: รวม
 */
export async function exportPxWeeklyExcel({
  weekLabel = "สัปดาห์ปัจจุบัน",
  buyers = [],
  transactions = [],
  selectedWeekId,
  filePrefix = "ยอดค่าซื้อของ",
}) {
  const workbook = new ExcelJS.Workbook();
  const safeSheetName =
    String(weekLabel)
      .replace(/[\\/*?:[\]]/g, "")
      .slice(0, 31) || "สรุปยอดสัปดาห์";

  const ws = workbook.addWorksheet(safeSheetName, {
    views: [{ state: "frozen", ySplit: 2 }],
  });

  // กำหนดความกว้างคอลัมน์ให้พอดีกับรายชื่อและตัวเลข
  ws.columns = [
    { key: "no", width: 7 },
    { key: "name", width: 25 },
    { key: "mon", width: 13 },
    { key: "tue", width: 13 },
    { key: "wed", width: 13 },
    { key: "thu", width: 13 },
    { key: "total", width: 14 },
  ];

  const thinBorder = {
    top: { style: "thin", color: { argb: "FF000000" } },
    left: { style: "thin", color: { argb: "FF000000" } },
    bottom: { style: "thin", color: { argb: "FF000000" } },
    right: { style: "thin", color: { argb: "FF000000" } },
  };

  // สีพื้นหลังหัวตาราง (น้ำเงิน #4A86E8) และตัวอักษรสีดำตัวหนา
  const headerFill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FF4A86E8" },
  };

  const headerFont = {
    name: "Arial",
    size: 11,
    bold: true,
    color: { argb: "FF000000" },
  };

  const bodyFont = {
    name: "Arial",
    size: 11,
    bold: false,
    color: { argb: "FF000000" },
  };

  const boldFont = {
    name: "Arial",
    size: 11,
    bold: true,
    color: { argb: "FF000000" },
  };

  // --- แถวที่ 1 และ 2: หัวตารางผสานเซลล์ ---
  ws.getRow(1).values = ["NO", "ชื่อ สกุล", "วันที่", null, null, null, "รวม"];
  ws.getRow(2).values = [
    null,
    null,
    "วันจันทร์",
    "วันอังคาร",
    "วันพุธ",
    "วันพฤหัสบดี",
    null,
  ];

  ws.mergeCells("A1:A2");
  ws.mergeCells("B1:B2");
  ws.mergeCells("C1:F1");
  ws.mergeCells("G1:G2");

  [1, 2].forEach((r) => {
    const row = ws.getRow(r);
    row.height = 23;
    for (let c = 1; c <= 7; c++) {
      const cell = row.getCell(c);
      cell.fill = headerFill;
      cell.font = headerFont;
      cell.border = thinBorder;
      cell.alignment = { vertical: "middle", horizontal: "center" };
    }
  });

  // --- แถวข้อมูลผู้ซื้อแต่ละคน (เริ่มแถวที่ 3) ---
  const startRow = 3;

  buyers.forEach((buyer, index) => {
    const r = startRow + index;
    const buyerTxs = transactions.filter(
      (t) => t.weekId === selectedWeekId && t.buyerId === buyer.id
    );

    const sumDay = (dayKey) =>
      buyerTxs
        .filter((t) => t.day === dayKey)
        .reduce((sum, t) => sum + Number(t.amount || 0), 0);

    const mon = sumDay("mon");
    const tue = sumDay("tue");
    const wed = sumDay("wed");
    const thu = sumDay("thu");

    const row = ws.getRow(r);
    row.height = 20;
    row.values = [
      buyer.seq ?? index + 1,
      buyer.name,
      mon,
      tue,
      wed,
      thu,
      { formula: `SUM(C${r}:F${r})` },
    ];

    for (let c = 1; c <= 7; c++) {
      const cell = row.getCell(c);
      cell.border = thinBorder;
      cell.font = c === 7 ? boldFont : bodyFont;

      if (c === 1) {
        cell.alignment = { vertical: "middle", horizontal: "right" };
        cell.numFmt = "0";
      } else if (c === 2) {
        cell.alignment = { vertical: "middle", horizontal: "left" };
      } else {
        cell.alignment = { vertical: "middle", horizontal: "right" };
        cell.numFmt = "General";
      }

      // คอลัมน์ G (รวมรายคน) พื้นหลังสีเหลือง #FFFF00
      if (c === 7) {
        cell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: "FFFFFF00" },
        };
      }
    }
  });

  // --- แถวสรุปรวมด้านล่างสุด ---
  const endRow = buyers.length > 0 ? startRow + buyers.length - 1 : startRow;
  const totalRowIdx = buyers.length > 0 ? endRow + 1 : startRow;
  const totalRow = ws.getRow(totalRowIdx);
  totalRow.height = 22;

  totalRow.values = [
    null,
    "รวม",
    buyers.length > 0 ? { formula: `SUM(C${startRow}:C${endRow})` } : 0,
    buyers.length > 0 ? { formula: `SUM(D${startRow}:D${endRow})` } : 0,
    buyers.length > 0 ? { formula: `SUM(E${startRow}:E${endRow})` } : 0,
    buyers.length > 0 ? { formula: `SUM(F${startRow}:F${endRow})` } : 0,
    buyers.length > 0 ? { formula: `SUM(G${startRow}:G${endRow})` } : 0,
  ];

  for (let c = 1; c <= 7; c++) {
    const cell = totalRow.getCell(c);
    cell.border = thinBorder;
    cell.font = boldFont;

    if (c === 2) {
      cell.alignment = { vertical: "middle", horizontal: "left" };
    } else if (c >= 3) {
      cell.alignment = { vertical: "middle", horizontal: "right" };
      cell.numFmt = "General";
    }

    // ช่องยอดรวมสุทธิ (G) พื้นหลังสีเขียว #00FF00
    if (c === 7) {
      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FF00FF00" },
      };
    }
  }

  // สร้างและดาวน์โหลดไฟล์ .xlsx
  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${filePrefix}_${weekLabel}.xlsx`;
  a.click();
  URL.revokeObjectURL(url);
}