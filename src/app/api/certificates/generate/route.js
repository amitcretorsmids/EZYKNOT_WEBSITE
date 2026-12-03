import { NextResponse } from "next/server";
import QRCode from "qrcode";
import { jsPDF } from "jspdf";
import { getAdminDb, isFirebaseAdminConfigured } from "@/lib/firebase/admin";
import { requireAdminPermission, writeAdminAuditLog } from "@/lib/firebase/serverAuth";
import { uploadBufferToR2, isR2Configured } from "@/lib/cloudflare/r2";
import { CERTIFICATE_STATUS } from "@/constants/enums";

/**
 * Generates a unique server-side certificate number via Firestore transaction,
 * creates a QR code pointing to `/verify-certificate/{number}`, builds a PDF,
 * uploads it to Cloudflare R2 (if configured), and stores metadata in Firestore.
 */
export async function POST(request) {
  try {
    if (!isFirebaseAdminConfigured()) {
      return NextResponse.json(
        { error: "Firebase Admin SDK is not configured." },
        { status: 503 }
      );
    }

    const adminUser = await requireAdminPermission(request, "certificates:manage");
    const body = await request.json().catch(() => ({}));
    const {
      studentId = "",
      studentName,
      courseId = "",
      courseName,
      organizationName = "Ezyknot",
      signatoryName = "Authorized Signatory",
      completionDate = new Date().toISOString().slice(0, 10),
    } = body;

    if (!studentName || !courseName) {
      return NextResponse.json(
        { error: "Student name and course name are required." },
        { status: 400 }
      );
    }

    const adminDb = getAdminDb();
    const year = new Date().getFullYear();
    const counterRef = adminDb.collection("counters").doc(`certificates_${year}`);

    // Atomic transaction guarantees unique, collision-free certificate number
    const certificateNumber = await adminDb.runTransaction(async (tx) => {
      const snap = await tx.get(counterRef);
      const nextSeq = (snap.exists ? Number(snap.data()?.seq || 0) : 0) + 1;
      tx.set(counterRef, { seq: nextSeq, year, updatedAt: new Date() }, { merge: true });
      return `EZY-${year}-${String(nextSeq).padStart(5, "0")}`;
    });

    const appUrl = (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/+$/, "");
    const verificationURL = `${appUrl}/verify-certificate/${encodeURIComponent(certificateNumber)}`;

    // Generate QR Code PNG data URL
    const qrDataUrl = await QRCode.toDataURL(verificationURL, {
      width: 240,
      margin: 1,
    });

    // Generate Certificate PDF (neutral placeholder layout until Ezyknot official template is supplied)
    const pdf = new jsPDF({
      orientation: "landscape",
      unit: "pt",
      format: "a4",
    });

    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();

    pdf.setFillColor(250, 250, 250);
    pdf.rect(0, 0, pageWidth, pageHeight, "F");

    pdf.setDrawColor(24, 24, 27);
    pdf.setLineWidth(4);
    pdf.rect(28, 28, pageWidth - 56, pageHeight - 56);
    pdf.setLineWidth(1);
    pdf.rect(38, 38, pageWidth - 76, pageHeight - 76);

    pdf.setTextColor(24, 24, 27);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(14);
    pdf.text(String(organizationName).toUpperCase(), pageWidth / 2, 95, { align: "center" });

    pdf.setFontSize(34);
    pdf.text("CERTIFICATE OF COMPLETION", pageWidth / 2, 150, { align: "center" });

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(14);
    pdf.setTextColor(82, 82, 91);
    pdf.text("This is to certify that", pageWidth / 2, 205, { align: "center" });

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(28);
    pdf.setTextColor(9, 9, 11);
    pdf.text(String(studentName), pageWidth / 2, 255, { align: "center" });

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(14);
    pdf.setTextColor(82, 82, 91);
    pdf.text("has successfully completed the program", pageWidth / 2, 298, { align: "center" });

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(20);
    pdf.setTextColor(24, 24, 27);
    pdf.text(String(courseName), pageWidth / 2, 338, { align: "center" });

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(12);
    pdf.setTextColor(82, 82, 91);
    pdf.text(`Completion Date: ${completionDate}`, pageWidth / 2, 378, { align: "center" });

    // QR Code bottom-left
    pdf.addImage(qrDataUrl, "PNG", 64, pageHeight - 172, 100, 100);
    pdf.setFontSize(9);
    pdf.text(`Certificate ID: ${certificateNumber}`, 64, pageHeight - 58);

    // Signatory bottom-right
    pdf.setDrawColor(113, 113, 122);
    pdf.line(pageWidth - 260, pageHeight - 105, pageWidth - 70, pageHeight - 105);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(11);
    pdf.setTextColor(24, 24, 27);
    pdf.text(String(signatoryName), pageWidth - 165, pageHeight - 86, { align: "center" });
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9);
    pdf.setTextColor(113, 113, 122);
    pdf.text(String(organizationName), pageWidth - 165, pageHeight - 72, { align: "center" });

    const pdfArrayBuffer = pdf.output("arraybuffer");
    const pdfBuffer = Buffer.from(pdfArrayBuffer);

    let certificateKey = "";
    let certificateURL = "";
    if (isR2Configured()) {
      const r2Key = `public/certificates/${certificateNumber}.pdf`;
      const uploaded = await uploadBufferToR2({
        buffer: pdfBuffer,
        key: r2Key,
        contentType: "application/pdf",
        isPublic: false,
      });
      certificateKey = uploaded.key;
      certificateURL = `/api/storage/signed-url?key=${encodeURIComponent(uploaded.key)}`;
    }

    const certRecord = {
      certificateNumber,
      studentId: studentId || "",
      studentName: String(studentName).trim(),
      courseId: courseId || "",
      courseName: String(courseName).trim(),
      organizationName: String(organizationName).trim(),
      signatoryName: String(signatoryName).trim(),
      completionDate,
      issueDate: new Date(),
      certificateKey,
      certificateURL,
      verificationURL,
      status: CERTIFICATE_STATUS.VALID,
      revocationReason: null,
      issuedBy: adminUser.uid,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await adminDb.collection("certificates").doc(certificateNumber).set(certRecord);

    await writeAdminAuditLog({
      adminId: adminUser.uid,
      action: "GENERATE_CERTIFICATE",
      entity: "certificates",
      entityId: certificateNumber,
      metadata: { studentName, courseName },
    });

    return NextResponse.json({
      success: true,
      certificate: certRecord,
      pdfBase64: pdfBuffer.toString("base64"),
    });
  } catch (error) {
    const status = error.status || 400;
    return NextResponse.json(
      { error: error.message || "Failed to generate certificate." },
      { status }
    );
  }
}
