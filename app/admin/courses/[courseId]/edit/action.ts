"use server";

import { requireAdmin } from "@/app/data/admin/requir-admin";
import { prisma } from "@/lib/db";
import { ApiRespponse } from "@/lib/types";
import { courseSchema, CourseSchemaType } from "@/lib/zodSchemas";
import arcjet, { detectBot, fixedWindow } from "@/lib/arcjet";
import { request } from "@arcjet/next";

const aj = arcjet
  .withRule(detectBot({ mode: "LIVE", allow: [] }))
  .withRule(fixedWindow({ mode: "LIVE", window: "1m", max: 5 }));

export default async function editCourse(
  data: CourseSchemaType,
  courseId: string
): Promise<ApiRespponse> {
  const session = await requireAdmin();

  try {
    const req = await request();
    const decision = await aj.protect(req, {
      fingerprint: session.user.id,
    });
    if (decision.isDenied()) {
      if (decision.reason.isRateLimit()) {
        return {
          massage: "You have exceeded the rate limit, please try again later",
          status: "error",
        };
      } else {
        return {
          massage:
            "you are detected as a bot, if it's a mistake contact support",
          status: "error",
        };
      }
    }

    const result = courseSchema.safeParse(data);
    if (!result.success) {
      return {
        status: "error",
        massage: "Invalid data",
      };
    }
    await prisma.course.update({
      where: { id: courseId, userId: session.user.id },
      data: { ...result.data, userId: session.user.id },
    });
    return {
      status: "success",
      massage: "Course updated successfully",
    };
  } catch {
    return {
      status: "error",
      massage: "Failed to update course",
    };
  }
}
