import { NextResponse } from "next/server";
import QRCode from "qrcode";
import bwipjs from "bwip-js/node";
import { renderToBuffer } from "@react-pdf/renderer";
import { createClient } from "@/lib/supabase/server";
import { IdCardDocument } from "@/components/pdf/id-card-document";

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, avatar_url")
    .eq("id", user.id)
    .single();

  const { data: enrollment } = await supabase
    .from("enrollments")
    .select("offering_id")
    .eq("user_id", user.id)
    .order("registered_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  let courseTitle = "CyberDefend Africa Academy";
  if (enrollment) {
    const { data: offering } = await supabase
      .from("course_offerings")
      .select("course_id")
      .eq("id", enrollment.offering_id)
      .single();
    if (offering) {
      const { data: course } = await supabase.from("courses").select("title").eq("id", offering.course_id).single();
      courseTitle = course?.title ?? courseTitle;
    }
  }

  const studentId = user.id.slice(0, 8).toUpperCase();
  const validThrough = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
  });

  const qrDataUrl = await QRCode.toDataURL(`${process.env.NEXT_PUBLIC_SITE_URL}/verify/${studentId}`, {
    margin: 1,
    width: 200,
  });

  const barcodeBuffer = await bwipjs.toBuffer({
    bcid: "code128",
    text: studentId,
    scale: 3,
    height: 10,
    includetext: true,
    textxalign: "center",
    backgroundcolor: "ffffff",
  });
  const barcodeDataUrl = `data:image/png;base64,${barcodeBuffer.toString("base64")}`;

  const buffer = await renderToBuffer(
    <IdCardDocument
      data={{
        studentName: profile?.full_name ?? "Student",
        studentId,
        course: courseTitle,
        validThrough,
        photoUrl: profile?.avatar_url ?? null,
        qrDataUrl,
        barcodeDataUrl,
      }}
    />,
  );

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="student-id-card.pdf"',
    },
  });
}
