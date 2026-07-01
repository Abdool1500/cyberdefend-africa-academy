import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Hero } from "@/components/marketing/hero";
import { About } from "@/components/marketing/about";
import { Programs } from "@/components/marketing/programs";
import { WhyChooseUs } from "@/components/marketing/why-choose-us";
import { Stats } from "@/components/marketing/stats";
import { Testimonials } from "@/components/marketing/testimonials";
import { Faq } from "@/components/marketing/faq";

export default function Home() {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        <Hero />
        <About />
        <Programs />
        <WhyChooseUs />
        <Stats />
        <Testimonials />
        <Faq />
      </main>
      <Footer />
    </>
  );
}
