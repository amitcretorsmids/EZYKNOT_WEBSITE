import { NextResponse } from "next/server";
import { getAdminDb, isFirebaseAdminConfigured } from "@/lib/firebase/admin";
import { requireAdminPermission } from "@/lib/firebase/serverAuth";
import { CERTIFICATE_STATUS, USER_ROLES } from "@/constants/enums";

export async function GET(request) {
  try {
    if (!isFirebaseAdminConfigured()) {
      return NextResponse.json(
        {
          configured: false,
          stats: {
            totalStudents: 0,
            totalCourses: 0,
            totalCategories: 0,
            totalInternships: 0,
            totalApplications: 0,
            totalCertificates: 0,
            totalVerifiedCertificates: 0,
          },
          recentStudents: [],
          recentApplications: [],
          recentActivities: [],
        },
        { status: 200 }
      );
    }

    await requireAdminPermission(request, "dashboard:view");
    const adminDb = getAdminDb();

    const [
      studentsSnap,
      coursesSnap,
      categoriesSnap,
      internshipsSnap,
      applicationsSnap,
      certificatesSnap,
      recentStudentsSnap,
      recentAppsSnap,
      recentLogsSnap,
    ] = await Promise.all([
      adminDb.collection("users").where("role", "==", USER_ROLES.STUDENT).count().get(),
      adminDb.collection("courses").count().get(),
      adminDb.collection("categories").count().get(),
      adminDb.collection("internships").count().get(),
      adminDb.collection("internshipApplications").count().get(),
      adminDb.collection("certificates").get(),
      adminDb
        .collection("users")
        .where("role", "==", USER_ROLES.STUDENT)
        .orderBy("createdAt", "desc")
        .limit(5)
        .get(),
      adminDb
        .collection("internshipApplications")
        .orderBy("submittedAt", "desc")
        .limit(5)
        .get(),
      adminDb.collection("adminActivityLogs").orderBy("timestamp", "desc").limit(8).get(),
    ]);

    const certs = certificatesSnap.docs.map((d) => d.data());
    const verifiedCerts = certs.filter((c) => c.status !== CERTIFICATE_STATUS.REVOKED).length;

    const statusBreakdown = {};
    for (const doc of recentAppsSnap.docs) {
      const s = doc.data()?.status || "Submitted";
      statusBreakdown[s] = (statusBreakdown[s] || 0) + 1;
    }

    return NextResponse.json({
      configured: true,
      stats: {
        totalStudents: studentsSnap.data().count,
        totalCourses: coursesSnap.data().count,
        totalCategories: categoriesSnap.data().count,
        totalInternships: internshipsSnap.data().count,
        totalApplications: applicationsSnap.data().count,
        totalCertificates: certs.length,
        totalVerifiedCertificates: verifiedCerts,
      },
      recentStudents: recentStudentsSnap.docs.map((d) => ({ id: d.id, ...d.data() })),
      recentApplications: recentAppsSnap.docs.map((d) => ({ id: d.id, ...d.data() })),
      recentActivities: recentLogsSnap.docs.map((d) => ({ id: d.id, ...d.data() })),
    });
  } catch (error) {
    const status = error.status || 500;
    return NextResponse.json(
      { error: error.message || "Failed to load admin analytics." },
      { status }
    );
  }
}
