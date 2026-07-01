import { z } from "zod";

const uuid = z.string().uuid();

export const markAttendanceSchema = z.object({
  sessionId: uuid,
  studentId: uuid,
  status: z.enum(["present", "absent", "late"]),
});

export const markLogReviewedSchema = z.object({
  logId: uuid,
});

export const changeUserRoleSchema = z.object({
  targetUserId: uuid,
  newRole: z.enum(["student", "instructor", "administrator"]),
});

export const reviewAdmissionSchema = z.object({
  applicationId: uuid,
  status: z.enum(["approved", "rejected"]),
});

export const assignInstructorSchema = z.object({
  instructorId: uuid,
  courseId: uuid,
});
