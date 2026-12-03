import { NextResponse } from "next/server";
import { getAdminDb, isFirebaseAdminConfigured } from "@/lib/firebase/admin";
import { verifyServerUser } from "@/lib/firebase/serverAuth";
import { ADMISSION_POSSIBILITY, PUBLISH_STATUS } from "@/constants/enums";

/**
 * Historical-Cutoff-Based Rank Predictor Engine.
 * Evaluates student rank/score against admin-managed `cutoffRecords` in Firestore.
 * Clearly distinguishes historical cutoffs from estimated admission probabilities.
 */
export async function POST(request) {
  try {
    if (!isFirebaseAdminConfigured()) {
      return NextResponse.json(
        { error: "Rank Predictor database is not configured yet." },
        { status: 503 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const {
      examinationId,
      examinationYear,
      rank,
      score,
      category = "General",
      gender = "",
      state = "",
      domicile = "",
    } = body;

    if (!examinationId) {
      return NextResponse.json({ error: "Please select an examination." }, { status: 400 });
    }

    const numericRank = Number(rank);
    if (!Number.isFinite(numericRank) || numericRank <= 0) {
      return NextResponse.json(
        { error: "Please enter a valid positive rank." },
        { status: 400 }
      );
    }

    const adminDb = getAdminDb();
    const examSnap = await adminDb.collection("examinations").doc(examinationId).get();
    if (!examSnap.exists || examSnap.data()?.status !== PUBLISH_STATUS.PUBLISHED) {
      return NextResponse.json({ error: "Selected examination is unavailable." }, { status: 404 });
    }

    let queryRef = adminDb
      .collection("cutoffRecords")
      .where("examinationId", "==", examinationId)
      .where("status", "==", PUBLISH_STATUS.PUBLISHED);

    if (examinationYear) {
      queryRef = queryRef.where("examinationYear", "==", Number(examinationYear));
    }
    if (category) {
      queryRef = queryRef.where("category", "==", category);
    }

    const snapshot = await queryRef.get();
    const records = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));

    const filtered = records.filter((rec) => {
      if (gender && rec.gender && rec.gender !== "All" && rec.gender !== gender) {
        return false;
      }
      if (state && rec.state && rec.state !== "All India" && rec.state !== state) {
        if (domicile && rec.quota === "Home State") {
          return rec.state === domicile;
        }
        return false;
      }
      return true;
    });

    // Transparent historical-cutoff comparison model:
    // - High Chance (Safe): userRank <= closingRank * 0.85
    // - Moderate Chance (Target): closingRank * 0.85 < userRank <= closingRank * 1.1
    // - Low Chance (Ambitious): closingRank * 1.1 < userRank <= closingRank * 1.35
    const predictions = [];
    for (const rec of filtered) {
      const closing = Number(rec.closingRank);
      if (!Number.isFinite(closing) || closing <= 0) continue;

      let possibility = null;
      let tierWeight = 99;

      if (numericRank <= closing * 0.85) {
        possibility = ADMISSION_POSSIBILITY.HIGH;
        tierWeight = 1;
      } else if (numericRank <= closing * 1.1) {
        possibility = ADMISSION_POSSIBILITY.MODERATE;
        tierWeight = 2;
      } else if (numericRank <= closing * 1.35) {
        possibility = ADMISSION_POSSIBILITY.LOW;
        tierWeight = 3;
      }

      if (possibility) {
        predictions.push({
          id: rec.id,
          collegeId: rec.collegeId,
          collegeName: rec.collegeName,
          collegeLocation: rec.collegeLocation || rec.state || "—",
          courseName: rec.courseName,
          examinationYear: rec.examinationYear,
          category: rec.category,
          quota: rec.quota || "All India",
          openingRank: rec.openingRank || null,
          closingRank: closing,
          admissionPossibility: possibility,
          notes: rec.notes || "",
          _tier: tierWeight,
        });
      }
    }

    predictions.sort((a, b) => a._tier - b._tier || a.closingRank - b.closingRank);
    const cleanResults = predictions.map(({ _tier, ...rest }) => rest);

    // Log prediction history if user is signed in
    const authUser = await verifyServerUser(request).catch(() => null);
    if (authUser) {
      await adminDb.collection("rankPredictions").add({
        studentId: authUser.uid,
        examinationId,
        inputData: {
          examinationYear: examinationYear || null,
          rank: numericRank,
          score: score || null,
          category,
          gender,
          state,
          domicile,
        },
        resultsCount: cleanResults.length,
        createdAt: new Date(),
      });
    }

    return NextResponse.json({
      examination: { id: examSnap.id, name: examSnap.data().name },
      totalMatched: cleanResults.length,
      predictions: cleanResults,
      disclaimer:
        "Predictions are estimated using previous years' historical cutoff records configured in Ezyknot. Actual counselling cutoffs vary by seat matrix, category rules, and applicant pool; admission is not guaranteed.",
    });
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Failed to run rank prediction." },
      { status: 500 }
    );
  }
}
