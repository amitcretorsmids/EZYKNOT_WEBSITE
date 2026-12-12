import { jsPDF } from "jspdf";
import QRCode from "qrcode";

function loadImage(src) {
  return new Promise((resolve) => {
    if (typeof window === "undefined") return resolve(null);
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawLaurelRibbonBadge({ side = "left", logoImg = null }) {
  if (typeof document === "undefined") return null;
  const W = 280;
  const H = 480;
  const scale = 2;
  const canvas = document.createElement("canvas");
  canvas.width = W * scale;
  canvas.height = H * scale;
  const ctx = canvas.getContext("2d");
  ctx.scale(scale, scale);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  // Ribbon body with bottom V-notch
  ctx.beginPath();
  ctx.moveTo(20, 0);
  ctx.lineTo(W - 20, 0);
  ctx.lineTo(W - 20, H - 15);
  ctx.lineTo(W / 2, H - 72);
  ctx.lineTo(20, H - 15);
  ctx.closePath();
  ctx.fillStyle = "#0b1f4d";
  ctx.fill();

  // Outer gold border along sides & bottom notch
  ctx.lineWidth = 10;
  ctx.strokeStyle = "#d4af37";
  ctx.stroke();

  // Inner thin gold pinstripe
  ctx.beginPath();
  ctx.moveTo(36, 0);
  ctx.lineTo(36, H - 28);
  ctx.moveTo(W - 36, 0);
  ctx.lineTo(W - 36, H - 28);
  ctx.lineWidth = 3;
  ctx.strokeStyle = "#f0c95c";
  ctx.stroke();

  // Outer gold medallion circle
  const cx = W / 2;
  const cy = 205;
  const r = 115;

  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = "#0b1f4d";
  ctx.fill();
  ctx.lineWidth = 12;
  ctx.strokeStyle = "#e0b84c";
  ctx.stroke();

  // Gold laurel wreath leaves (left & right arcs)
  ctx.fillStyle = "#e0b84c";
  for (let i = 0; i < 9; i++) {
    const t = -0.7 + (i / 8) * 1.45;
    // Left leaf
    ctx.save();
    ctx.translate(cx - Math.cos(t) * 86, cy + Math.sin(t) * 86);
    ctx.rotate(-t - 0.5);
    ctx.beginPath();
    ctx.ellipse(0, 0, 11, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Right leaf
    ctx.save();
    ctx.translate(cx + Math.cos(t) * 86, cy + Math.sin(t) * 86);
    ctx.rotate(t + 0.5);
    ctx.beginPath();
    ctx.ellipse(0, 0, 11, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Bottom star inside medallion
  ctx.fillStyle = "#f0c95c";
  ctx.font = "bold 24px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("★", cx, cy + 84);

  // Inner circle emblem (clipped cleanly to circle on both sides)
  const ir = 58;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy - 8, ir, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();
  if (side === "left") {
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    if (logoImg) {
      const aspect = (logoImg.naturalHeight || 160) / (logoImg.naturalWidth || 400);
      const drawW = 96;
      const drawH = drawW * aspect;
      ctx.drawImage(logoImg, cx - drawW / 2, cy - 8 - drawH / 2, drawW, drawH);
    } else {
      ctx.fillStyle = "#102860";
      ctx.font = "bold 20px sans-serif";
      ctx.fillText("EzyKnot", cx, cy - 8);
    }
  } else {
    // Creators Mind real logo clipped inside circle with zero white corners
    if (logoImg) {
      const pad = 3;
      ctx.drawImage(
        logoImg,
        cx - ir - pad,
        cy - 8 - ir - pad,
        (ir + pad) * 2,
        (ir + pad) * 2
      );
    } else {
      ctx.fillStyle = "#0f172a";
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 14px sans-serif";
      ctx.fillText("CREATORS", cx, cy + 8);
      ctx.fillStyle = "#cbd5e1";
      ctx.font = "bold 10px sans-serif";
      ctx.fillText("— MIND —", cx, cy + 22);
    }
  }
  ctx.restore();

  return canvas.toDataURL("image/png");
}

function drawCircleIconDataUrl(type, { bg = "#f6edd6", stroke = "#102860", ring = "#d4af37" } = {}) {
  if (typeof document === "undefined") return null;
  const size = 96;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  const cx = size / 2;
  const cy = size / 2;

  ctx.beginPath();
  ctx.arc(cx, cy, 42, 0, Math.PI * 2);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = ring;
  ctx.stroke();

  ctx.strokeStyle = stroke;
  ctx.fillStyle = stroke;
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  if (type === "globe") {
    ctx.beginPath();
    ctx.arc(cx, cy, 20, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(cx, cy, 10, 20, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 20, cy);
    ctx.lineTo(cx + 20, cy);
    ctx.moveTo(cx - 17, cy - 10);
    ctx.lineTo(cx + 17, cy - 10);
    ctx.moveTo(cx - 17, cy + 10);
    ctx.lineTo(cx + 17, cy + 10);
    ctx.stroke();
  } else if (type === "calendar") {
    ctx.strokeRect(cx - 18, cy - 14, 36, 32);
    ctx.beginPath();
    ctx.moveTo(cx - 18, cy - 4);
    ctx.lineTo(cx + 18, cy - 4);
    ctx.moveTo(cx - 10, cy - 20);
    ctx.lineTo(cx - 10, cy - 10);
    ctx.moveTo(cx + 10, cy - 20);
    ctx.lineTo(cx + 10, cy - 10);
    ctx.stroke();
    [-9, 0, 9].forEach((dx) => {
      [5, 13].forEach((dy) => {
        ctx.fillRect(cx + dx - 2, cy + dy - 2, 4, 4);
      });
    });
  } else if (type === "mail") {
    ctx.strokeRect(cx - 19, cy - 13, 38, 26);
    ctx.beginPath();
    ctx.moveTo(cx - 19, cy - 13);
    ctx.lineTo(cx, cy + 2);
    ctx.lineTo(cx + 19, cy - 13);
    ctx.stroke();
  } else if (type === "pin") {
    ctx.beginPath();
    ctx.arc(cx, cy - 5, 12, Math.PI, 0, false);
    ctx.lineTo(cx, cy + 19);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy - 5, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  return canvas.toDataURL("image/png");
}

function drawFooterBarDataUrl() {
  if (typeof document === "undefined") return null;
  const W = 2970;
  const H = 150;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#071636";
  ctx.fillRect(0, 0, W, H);

  const items = [
    { type: "globe", text: "www.ezyknotcareers.com", x: 110 },
    { type: "mail", text: "info@ezyknotcareers.com", x: 1100 },
    { type: "pin", text: "Noida, Patna & Purnea", x: 2150 },
  ];

  const drawIcon = (type, cx, cy) => {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, 42, 0, Math.PI * 2);
    ctx.strokeStyle = "#f4a100";
    ctx.lineWidth = 5;
    ctx.stroke();

    ctx.strokeStyle = "#f4a100";
    ctx.fillStyle = "#f4a100";
    ctx.lineWidth = 3.6;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    if (type === "globe") {
      ctx.beginPath();
      ctx.arc(cx, cy, 20, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx, cy, 10, 20, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - 20, cy);
      ctx.lineTo(cx + 20, cy);
      ctx.moveTo(cx - 17, cy - 10);
      ctx.lineTo(cx + 17, cy - 10);
      ctx.moveTo(cx - 17, cy + 10);
      ctx.lineTo(cx + 17, cy + 10);
      ctx.stroke();
    } else if (type === "mail") {
      ctx.strokeRect(cx - 18, cy - 12, 36, 24);
      ctx.beginPath();
      ctx.moveTo(cx - 18, cy - 12);
      ctx.lineTo(cx, cy + 2);
      ctx.lineTo(cx + 18, cy - 12);
      ctx.stroke();
    } else if (type === "pin") {
      ctx.beginPath();
      ctx.arc(cx, cy - 5, 11, Math.PI, 0, false);
      ctx.lineTo(cx, cy + 18);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy - 5, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };

  ctx.fillStyle = "#ffffff";
  ctx.font = '300 46px "Plus Jakarta Sans", "Montserrat", "Inter", "Helvetica Neue", Arial, sans-serif';
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";

  items.forEach((item) => {
    drawIcon(item.type, item.x, H / 2);
    // Render with sleek letter spacing
    let cursorX = item.x + 68;
    for (const ch of item.text) {
      ctx.fillText(ch, cursorX, H / 2 + 2);
      cursorX += ctx.measureText(ch).width + 2.2;
    }
  });

  return canvas.toDataURL("image/png");
}

function drawMsmeBadgeDataUrl() {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 240;
  canvas.height = 95;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, 240, 95);

  // Emblem pillar
  ctx.fillStyle = "#475569";
  ctx.fillRect(18, 22, 18, 36);
  ctx.beginPath();
  ctx.arc(27, 18, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#334155";
  ctx.font = "bold 9px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("सत्यमेव जयते", 27, 72);

  // Red MSME text
  ctx.fillStyle = "#dc2626";
  ctx.font = "900 32px sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("MSME", 52, 46);

  ctx.fillStyle = "#334155";
  ctx.font = "bold 11px sans-serif";
  ctx.fillText("सूक्ष्म, लघु एवं मध्यम उद्यम", 52, 63);
  ctx.font = "bold 9px sans-serif";
  ctx.fillText("MICRO, SMALL & MEDIUM ENTERPRISES", 52, 76);

  return canvas.toDataURL("image/png");
}

function drawMcaBadgeDataUrl() {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 240;
  canvas.height = 95;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, 240, 95);

  // Emblem pillar
  ctx.fillStyle = "#475569";
  ctx.fillRect(18, 22, 18, 36);
  ctx.beginPath();
  ctx.arc(27, 18, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#334155";
  ctx.font = "bold 9px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("सत्यमेव जयते", 27, 72);

  // M C A boxes
  const letters = ["M", "C", "A"];
  letters.forEach((ch, idx) => {
    ctx.fillStyle = "#102860";
    ctx.fillRect(50, 14 + idx * 19, 17, 16);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 12px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(ch, 58.5, 26 + idx * 19);
  });

  ctx.fillStyle = "#102860";
  ctx.font = "bold 13px sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("MINISTRY OF", 74, 26);
  ctx.fillText("CORPORATE", 74, 45);
  ctx.fillText("AFFAIRS", 74, 64);

  ctx.fillStyle = "#64748b";
  ctx.font = "bold 9.5px sans-serif";
  ctx.fillText("GOVERNMENT OF INDIA", 50, 82);

  return canvas.toDataURL("image/png");
}

export async function downloadInternshipCertificatePdf(certificate) {
  const certId = certificate?.certificateNumber || "EKC/ANU1407";
  const studentName = certificate?.studentName || "Anushka Verma";
  const domain =
    certificate?.domain || certificate?.fieldDomain || certificate?.courseName || "HR Intern";
  const startDate = certificate?.startDate || "14 July 2026";
  const endDate = certificate?.endDate || "14 September 2026";
  const duration = certificate?.duration || certificate?.period || `${startDate} – ${endDate}`;
  const orgRefId = certificate?.orgRefId || "CORPORATE6a86acce224411787210958";
  const directorName = certificate?.directorName || "Kumar Shubham";

  const verifyBaseUrl =
    process.env.NEXT_PUBLIC_APP_URL && !process.env.NEXT_PUBLIC_APP_URL.includes("localhost")
      ? process.env.NEXT_PUBLIC_APP_URL.replace(/\/$/, "")
      : "https://ezyknotcareers.com";
  const verifyUrl = `${verifyBaseUrl}/verify-certificate?id=${encodeURIComponent(certId)}`;

  const [logoImg, creatorsMindImg, isoImg, msmeImg, mcaImg, qrDataUrl] = await Promise.all([
    loadImage("/logos/ezyknot-logo-hd.png"),
    loadImage("/logos/creators-mind.jpg"),
    loadImage("/logos/iso-9001.png"),
    loadImage("/logos/msme.png"),
    loadImage("/logos/mca.png"),
    QRCode.toDataURL(verifyUrl, {
      width: 320,
      margin: 1,
      color: { dark: "#102860", light: "#ffffff" },
    }).catch(() => null),
  ]);

  const toPngDataUrl = (img) => {
    if (!img || typeof document === "undefined") return null;
    try {
      const c = document.createElement("canvas");
      c.width = img.naturalWidth || 400;
      c.height = img.naturalHeight || 400;
      const cctx = c.getContext("2d");
      cctx.imageSmoothingEnabled = true;
      cctx.imageSmoothingQuality = "high";
      cctx.drawImage(img, 0, 0);
      return c.toDataURL("image/png");
    } catch {
      return null;
    }
  };

  const drawWatermarkDataUrl = (img) => {
    if (!img || typeof document === "undefined") return null;
    try {
      // Crop strictly the standalone "e" arrow icon (exclude "E" of EzyKnot and "C" of Careers)
      const sw = Math.floor((img.naturalWidth || 800) * 0.345);
      const sh = Math.floor((img.naturalHeight || 320) * 0.78);
      const c = document.createElement("canvas");
      c.width = sw;
      c.height = sh;
      const cctx = c.getContext("2d");
      cctx.imageSmoothingEnabled = true;
      cctx.imageSmoothingQuality = "high";
      cctx.globalAlpha = 0.11;
      cctx.drawImage(img, 0, 0, sw, sh, 0, 0, sw, sh);
      return { url: c.toDataURL("image/png"), aspect: sh / sw };
    } catch {
      return null;
    }
  };

  const logoDataUrl = toPngDataUrl(logoImg);
  const logoAspect =
    logoImg && logoImg.naturalWidth ? logoImg.naturalHeight / logoImg.naturalWidth : 0.4;
  const watermark = drawWatermarkDataUrl(logoImg);
  const isoDataUrl = toPngDataUrl(isoImg);
  const isoAspect =
    isoImg && isoImg.naturalWidth ? isoImg.naturalHeight / isoImg.naturalWidth : 1;

  const leftRibbonUrl = drawLaurelRibbonBadge({ side: "left", logoImg });
  const rightRibbonUrl = drawLaurelRibbonBadge({ side: "right", logoImg: creatorsMindImg });
  const msmeUrl = toPngDataUrl(msmeImg) || drawMsmeBadgeDataUrl();
  const msmeAspect =
    msmeImg && msmeImg.naturalWidth ? msmeImg.naturalHeight / msmeImg.naturalWidth : 0.42;
  const mcaUrl = toPngDataUrl(mcaImg) || drawMcaBadgeDataUrl();
  const mcaAspect =
    mcaImg && mcaImg.naturalWidth ? mcaImg.naturalHeight / mcaImg.naturalWidth : 0.48;

  const domainIconUrl = drawCircleIconDataUrl("globe");
  const durationIconUrl = drawCircleIconDataUrl("calendar");
  const footerGlobeUrl = drawCircleIconDataUrl("globe", {
    bg: "#071636",
    stroke: "#f4a100",
    ring: "#f4a100",
  });
  const footerMailUrl = drawCircleIconDataUrl("mail", {
    bg: "#071636",
    stroke: "#f4a100",
    ring: "#f4a100",
  });
  const footerPinUrl = drawCircleIconDataUrl("pin", {
    bg: "#071636",
    stroke: "#f4a100",
    ring: "#f4a100",
  });

  // A4 Landscape (297 x 210 mm)
  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  const W = 297;
  const H = 210;

  // White background
  doc.setFillColor(255, 255, 255);
  doc.rect(0, 0, W, H, "F");

  // Large subtle centered "e" arrow watermark behind text
  if (watermark?.url) {
    const wmW = 108;
    const wmH = wmW * watermark.aspect;
    doc.addImage(watermark.url, "PNG", W / 2 - wmW / 2, 54, wmW, wmH);
  }

  // Bottom-right gold & navy corner accents
  doc.setFillColor(11, 31, 77);
  doc.triangle(W, H - 15, W - 44, H - 15, W, H - 62, "F");
  doc.setFillColor(197, 155, 39);
  doc.triangle(W - 44, H - 15, W - 52, H - 15, W, H - 62, "F");

  // Left Ribbon Badge (2nd screenshot) & Right Ribbon Badge (3rd screenshot)
  if (leftRibbonUrl) {
    doc.addImage(leftRibbonUrl, "PNG", 7, 0, 40, 68);
  }
  if (rightRibbonUrl) {
    doc.addImage(rightRibbonUrl, "PNG", W - 47, 0, 40, 68);
  }

  // Top-right Certificate ID next to right ribbon
  doc.setTextColor(16, 40, 96);
  doc.setFont("helvetica", "bolditalic");
  doc.setFontSize(10);
  doc.text(`Certificate ID: ${certId}`, W - 52, 10, { align: "right" });

  // Top-center EzyKnot logo (exact aspect ratio, crisp HD)
  if (logoDataUrl) {
    const logoW = 68;
    const logoH = logoW * logoAspect;
    doc.addImage(logoDataUrl, "PNG", W / 2 - logoW / 2, 5.5, logoW, logoH);
  } else {
    doc.setTextColor(16, 40, 96);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.text("EzyKnot Careers", W / 2, 19, { align: "center" });
  }

  // Title: INTERNSHIP CERTIFICATE
  doc.setTextColor(16, 40, 96);
  doc.setFont("times", "bold");
  doc.setFontSize(34);
  doc.text("INTERNSHIP", W / 2, 46, { align: "center" });

  doc.setDrawColor(197, 155, 39);
  doc.setLineWidth(0.6);
  doc.line(74, 54, 112, 54);
  doc.line(185, 54, 223, 54);

  doc.setTextColor(180, 134, 30);
  doc.setFont("times", "normal");
  doc.setFontSize(18);
  doc.text("C E R T I F I C A T E", W / 2, 56, { align: "center" });

  doc.setTextColor(16, 40, 96);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text("T H I S   I S   T O   C E R T I F Y   T H A T", W / 2, 66, { align: "center" });

  // Student Name
  doc.setTextColor(16, 40, 96);
  doc.setFont("times", "normal");
  doc.setFontSize(28);
  doc.text(studentName, W / 2, 83, { align: "center" });
  doc.setDrawColor(197, 155, 39);
  doc.setLineWidth(0.5);
  doc.line(82, 86, 215, 86);

  // Body Text
  doc.setTextColor(16, 40, 96);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.text(
    "has successfully completed the internship program at EzyKnot Careers Pvt. Ltd.",
    W / 2,
    96,
    { align: "center" }
  );
  doc.setFont("helvetica", "bold");
  doc.text(
    `in the domain of ${domain} from ${startDate} to ${endDate}.`,
    W / 2,
    103,
    { align: "center" }
  );

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(51, 65, 85);
  doc.text(
    "During this period, the intern demonstrated dedication, a strong willingness to learn,",
    W / 2,
    114,
    { align: "center" }
  );
  doc.text(
    "and made valuable contributions to the team. We appreciate the commitment",
    W / 2,
    119.5,
    { align: "center" }
  );
  doc.text("and effort shown throughout the internship.", W / 2, 125, { align: "center" });

  // AICTE & Org Ref Id
  doc.setTextColor(16, 40, 96);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text("AICTE INTERNSHIP APPROVED", W / 2, 135, { align: "center" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.text(`Org. Ref. Id: ${orgRefId}`, W / 2, 140, { align: "center" });

  // Left ISO 9001 badge image
  if (isoDataUrl) {
    const isoW = 30;
    const isoH = isoW * isoAspect;
    doc.addImage(isoDataUrl, "PNG", 9, 102, isoW, isoH);
  } else {
    doc.setDrawColor(16, 40, 96);
    doc.setLineWidth(0.5);
    doc.circle(23, 118, 12, "S");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    doc.text("ISO 9001", 23, 118.5, { align: "center" });
    doc.setFontSize(5.5);
    doc.text("CERTIFIED", 23, 113, { align: "center" });
    doc.text("GUARANTEE", 23, 124, { align: "center" });
  }

  // Bottom Row: Balanced horizontal alignment across all 5 blocks
  // 1. Domain & Duration (left)
  if (domainIconUrl) {
    doc.addImage(domainIconUrl, "PNG", 14, 155, 8.5, 8.5);
  }
  doc.setTextColor(16, 40, 96);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text("Domain", 25, 158.5);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.2);
  doc.text(domain, 25, 163.2);

  if (durationIconUrl) {
    doc.addImage(durationIconUrl, "PNG", 14, 169, 8.5, 8.5);
  }
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text("Duration", 25, 172.5);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.2);
  doc.text(duration, 25, 177.2);

  // 2. MSME | 3. Dynamic QR Code | 4. MCA (centered symmetrically around W / 2)
  const centerY = 165.5;
  if (msmeUrl) {
    const mw = 42;
    const mh = mw * msmeAspect;
    doc.addImage(msmeUrl, "PNG", 88, centerY - mh / 2, mw, mh);
  }
  if (qrDataUrl) {
    const qrSize = 22;
    doc.addImage(qrDataUrl, "PNG", W / 2 - qrSize / 2, centerY - qrSize / 2, qrSize, qrSize);
  }
  if (mcaUrl) {
    const mcw = 40;
    const mch = mcw * mcaAspect;
    doc.addImage(mcaUrl, "PNG", 167, centerY - mch / 2, mcw, mch);
  }

  doc.setTextColor(16, 40, 96);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.text("verify your certificate", W / 2, 182, { align: "center" });

  // 5. Blank Signature Line + Director Name below (right)
  doc.setDrawColor(148, 163, 184);
  doc.setLineWidth(0.5);
  doc.line(218, 164, 266, 164);
  doc.setTextColor(16, 40, 96);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text(directorName, 242, 170, { align: "center" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.text("Director", 242, 175, { align: "center" });
  doc.text("EzyKnot Careers Pvt. Ltd.", 242, 180, { align: "center" });

  const footerBarUrl = drawFooterBarDataUrl();
  // Bottom Navy Footer Bar (high-DPI sleek light sans font + crisp gold-ring icons)
  if (footerBarUrl) {
    doc.addImage(footerBarUrl, "PNG", 0, H - 15, W, 15);
  } else {
    doc.setFillColor(7, 22, 54);
    doc.rect(0, H - 15, W, 15, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10.5);
    doc.text("www.ezyknotcareers.com", 23.5, H - 6.2);
    doc.text("info@ezyknotcareers.com", 121.5, H - 6.2);
    doc.text("Noida, Patna & Purnea", 229.5, H - 6.2);
  }

  const safeFile = certId.replace(/[^a-zA-Z0-9_-]/g, "_");
  const filename = `${safeFile}_Certificate.pdf`;

  // 1. Open directly in browser PDF viewer tab
  if (typeof window !== "undefined") {
    const blobUrl = doc.output("bloburl");
    window.open(blobUrl, "_blank", "noopener,noreferrer");
  }

  // 2. Also download the PDF file
  doc.save(filename);
}
