# Cloud Firestore Database Schema — Ezyknot

All collections use server timestamps (`createdAt`, `updatedAt`) and explicit status enums (`published` | `draft` | `archived`).

## 1. `users/{uid}`
- `uid` (string)
- `fullName` (string)
- `email` (string)
- `phoneNumber` (string, E.164 format)
- `photoURL` (string)
- `role` (`student` | `super_admin` | `admin` | `content_manager` | `internship_manager`)
- `accountStatus` (`active` | `suspended` | `pending`)
- `createdAt`, `updatedAt` (timestamp)

## 2. `studentProfiles/{uid}`
- `studentId` (string, formatted student identifier e.g. `EZY-STU-0001`)
- `uid` (string, references `users/{uid}`)
- `collegeName` (string)
- `department` (string)
- `currentYear` (string)
- `academicDetails` (map: `university`, `enrollmentNumber`, `cgpa`, `passingYear`)
- `skills` (array of strings)
- `resumeURL` (string)
- `enrolledCourseIds` (array of strings)
- `updatedAt` (timestamp)

## 3. `categories/{categoryId}`
- `name` (string)
- `slug` (string, unique)
- `description` (string)
- `imageURL` (string)
- `featured` (boolean)
- `status` (`published` | `draft` | `archived`)
- `displayOrder` (number)
- `createdAt`, `updatedAt` (timestamp)

## 4. `courses/{courseId}`
- `title` (string)
- `slug` (string, unique)
- `shortDescription` (string)
- `description` (string / rich text HTML)
- `overview` (string)
- `objectives` (array of strings)
- `outcomes` (array of strings)
- `eligibility` (string)
- `thumbnailURL` (string)
- `bannerURL` (string)
- `categoryId` (string)
- `categoryName` (string, denormalized display label)
- `duration` (string)
- `level` (`Beginner` | `Intermediate` | `Advanced` | `All Levels`)
- `mode` (`Online Live` | `Self-Paced` | `Hybrid` | `Offline`)
- `type` (`Certification` | `Bootcamp` | `Degree Program` | `Skill Track` | `Free Course`)
- `price` (number)
- `discountedPrice` (number | null)
- `rating` (number | null)
- `instructor` (map: `name`, `title`, `bio`, `photoURL`)
- `curriculum` (array of module maps: `{ title, duration, lessons: string[] }`)
- `faqs` (array of `{ question, answer }`)
- `featured` (boolean)
- `status` (`published` | `draft` | `archived`)
- `displayOrder` (number)
- `createdAt`, `updatedAt` (timestamp)

## 5. `internships/{internshipId}`
- `title`, `slug`, `organizationName`, `description`
- `category`, `duration`, `eligibility`, `skills` (array)
- `workMode` (`Remote` | `On-site` | `Hybrid`), `location`
- `applicationDeadline` (timestamp)
- `availablePositions` (number)
- `imageURL` (string)
- `status` (`published` | `draft` | `archived`)
- `createdAt`, `updatedAt`

## 6. `internshipApplications/{applicationId}`
- `studentId` (string, uid)
- `internshipId` (string)
- `internshipTitle` (string)
- `applicationData` (map: `fullName`, `email`, `phoneNumber`, `collegeName`, `department`, `currentYear`, `skills`, `additionalInfo`)
- `resumeURL` (string)
- `status` (`Submitted` | `Under Review` | `Shortlisted` | `Selected` | `Rejected`)
- `remarks` (string, admin internal notes)
- `submittedAt`, `updatedAt` (timestamp)

## 7. `academicResources/{resourceId}`
- `title`, `description`
- `type` (`notifications` | `examinations` | `results` | `syllabus` | `calendar` | `pyq` | `study-materials` | `notices`)
- `category` (branch/semester e.g., `CSE - Sem 5`)
- `fileURL` (string)
- `externalURL` (string)
- `publicationDate` (timestamp)
- `status` (`published` | `draft` | `archived`)
- `createdAt`, `updatedAt`

## 8. `certificates/{certificateNumber}`
- `certificateNumber` (string, unique server-generated e.g. `EZY-2026-00001`)
- `studentId` (string)
- `studentName` (string)
- `courseId` (string)
- `courseName` (string)
- `organizationName` (string)
- `signatoryName` (string)
- `issueDate` (timestamp)
- `certificateURL` (string, PDF in Storage)
- `verificationURL` (string)
- `status` (`valid` | `revoked` | `reissued`)
- `revocationReason` (string | null)
- `issuedBy` (string, admin uid)
- `createdAt`, `updatedAt`

## 9. Rank Predictor Collections
- `examinations/{examId}`: `name`, `slug`, `description`, `years` (array), `categories` (array), `states` (array), `requiredFields` (array), `status`
- `colleges/{collegeId}`: `name`, `location`, `state`, `type`, `description`, `website`, `status`
- `collegeCourses/{id}`: `collegeId`, `courseName`, `program`, `status`
- `cutoffRecords/{id}`: `examinationId`, `examinationYear`, `collegeId`, `collegeName`, `collegeLocation`, `courseId`, `courseName`, `category`, `gender`, `quota`, `openingRank`, `closingRank`, `status`
- `rankPredictions/{id}`: `studentId`, `examinationId`, `inputData`, `resultsCount`, `createdAt`

## 10. CMS & Operations Collections
- `homepageContent/{sectionId}`: `section`, `content` (map), `status`, `displayOrder`, `updatedAt`
- `websiteSettings/general`: `navigation`, `footer`, `contact`, `about`, `seo`
- `testimonials/{id}`: `studentName`, `role`, `message`, `imageURL`, `rating`, `status`
- `faqs/{id}`: `question`, `answer`, `status`, `displayOrder`
- `contactInquiries/{id}`: `name`, `email`, `phone`, `subject`, `message`, `status`, `createdAt`
- `notifications/{id}`: `title`, `message`, `audience`, `status`, `createdAt`
- `adminActivityLogs/{id}`: `adminId`, `action`, `entity`, `entityId`, `metadata`, `timestamp`
