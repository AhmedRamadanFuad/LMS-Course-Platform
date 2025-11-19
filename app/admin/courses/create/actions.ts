"use server";

import { requireAdmin } from "@/app/data/admin/requir-admin";
import arcjet, { detectBot, fixedWindow } from "@/lib/arcjet";
import { prisma } from "@/lib/db";
import { ApiRespponse } from "@/lib/types";
import { courseSchema, CourseSchemaType } from "@/lib/zodSchemas";
import { request } from "@arcjet/next";

const aj = arcjet
  .withRule(detectBot({ mode: "LIVE", allow: [] }))
  .withRule(fixedWindow({ mode: "LIVE", window: "1m", max: 5 }));

export async function createCourse(
  data: CourseSchemaType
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

    const validation = courseSchema.safeParse(data);
    if (!validation.success) {
      return {
        status: "error",
        massage: "Invalid form data",
      };
    }

    await prisma.course.create({
      data: { ...validation.data, userId: session.user.id },
    });
    return {
      status: "success",
      massage: "Course created successfully",
    };
  } catch {
    return {
      status: "error",
      massage: "Something went wrong",
    };
  }
}
