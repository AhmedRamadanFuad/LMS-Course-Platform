import { DeleteObjectCommand } from "@aws-sdk/client-s3";
import { S3 } from "@/lib/S3client";
import { env } from "@/lib/env";
import { NextResponse } from "next/server";
import arcjet, { detectBot, fixedWindow } from "@/lib/arcjet";
import { requireAdmin } from "@/app/data/admin/requir-admin";

const aj = arcjet
  .withRule(detectBot({ mode: "LIVE", allow: [] }))
  .withRule(fixedWindow({ window: "1m", max: 5, mode: "LIVE" }));

export async function DELETE(request: Request) {
  const session = await requireAdmin();

  try {
    const decision = await aj.protect(request, {
      fingerprint: session?.user.id as string,
    });
    if (decision.isDenied()) {
      return NextResponse.json(
        { error: "Rate limit exceeded or bot detected, wait a minute" },
        { status: 429 }
      );
    }

    const { key } = await request.json();

    if (!key) {
      return NextResponse.json(
        { error: "File key is required" },
        { status: 400 }
      );
    }

    const command = new DeleteObjectCommand({
      Bucket: env.NEXT_PUBLIC_S3_BUCKET_NANE_IMAGES,
      Key: key,
    });

    await S3.send(command);

    return NextResponse.json({ success: true, message: "File deleted" });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to delete file", details: String(error) },
      { status: 500 }
    );
  }
}
