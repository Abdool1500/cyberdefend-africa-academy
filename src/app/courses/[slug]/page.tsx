import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { CourseHero } from "@/components/marketing/course-hero";
import { CourseCurriculum } from "@/components/marketing/course-curriculum";
import { CourseOutcomes } from "@/components/marketing/course-outcomes";
import { RelatedPrograms } from "@/components/marketing/related-programs";
import { programs } from "@/lib/marketing-data";
import { courseDetails } from "@/lib/course-details";

export function generateStaticParams() {
  return programs.map((program) => ({ slug: program.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const program = programs.find((p) => p.slug === slug);
  if (!program) return {};

  return {
    title: `${program.title} | CyberDefend Africa Academy`,
    description: program.description,
  };
}

export default async function CoursePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const program = programs.find((p) => p.slug === slug);
  const details = courseDetails[slug];

  if (!program || !details) {
    notFound();
  }

  return (
    <>
      <Navbar />
      <main className="flex-1">
        <CourseHero slug={slug} topicCount={details.topics.length} />
        <CourseCurriculum slug={slug} />
        <CourseOutcomes outcomes={details.outcomes} />
        <RelatedPrograms currentSlug={slug} />
      </main>
      <Footer />
    </>
  );
}
