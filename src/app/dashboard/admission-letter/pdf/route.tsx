import { NextResponse } from "next/server";
import QRCode from "qrcode";
import { renderToBuffer } from "@react-pdf/renderer";
import { createClient } from "@/lib/supabase/server";
import { AdmissionLetterDocument } from "@/components/pdf/admission-letter-document";

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const { data: profile } = await supabase.from("profiles").select("full_name").eq("id", user.id).single();

  const { data: enrollment } = await supabase
    .from("enrollments")
    .select("offering_id, registered_at")
    .eq("user_id", user.id)
    .order("registered_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!enrollment) {
    return new NextResponse("Register for a course before generating an admission letter.", { status: 404 });
  }

  const { data: offering } = await supabase
    .from("course_offerings")
    .select("semester, course_id")
    .eq("id", enrollment.offering_id)
    .single();

  const { data: course } = offering
    ? await supabase.from("courses").select("title").eq("id", offering.course_id).single()
    : { data: null };

  const verificationCode = user.id.slice(0, 8).toUpperCase();
  const qrDataUrl = await QRCode.toDataURL(`${process.env.NEXT_PUBLIC_SITE_URL}/verify/${verificationCode}`, {
    margin: 1,
    width: 200,
  });

  const buffer = await renderToBuffer(
    <AdmissionLetterDocument
      data={{
        studentName: profile?.full_name ?? "Student",
        program: course?.title ?? "CyberDefend Africa Academy Program",
        semester: offering?.semester ?? "",
        registeredAt: new Date(enrollment.registered_at).toLocaleDateString(undefined, {
          year: "numeric",
          month: "long",
          day: "numeric",
        }),
        verificationCode,
        qrDataUrl,
      }}
    />,
  );

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="admission-letter.pdf"',
    },
  });
}
