import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { Marquee } from "@/components/Marquee";
import { About } from "@/components/About";
import { Pricing } from "@/components/Pricing";
import { Gallery } from "@/components/Gallery";
import { Reviews } from "@/components/Reviews";
import { Visit } from "@/components/Visit";
import { Footer } from "@/components/Footer";
import { FloatingSocial } from "@/components/FloatingSocial";
import { getPlans } from "@/lib/data";
import { getGoogleData } from "@/lib/google-reviews";

export const revalidate = 600;

export default async function Home() {
  const [plans, google] = await Promise.all([getPlans(), getGoogleData()]);

  return (
    <>
      <Navbar />
      <main>
        <Hero rating={google.rating} total={google.total} />
        <Marquee />
        <About />
        <Pricing plans={plans} />
        <Gallery photos={google.photos} />
        <Reviews
          reviews={google.reviews}
          rating={google.rating}
          total={google.total}
        />
        <Visit />
      </main>
      <Footer />
      <FloatingSocial />
    </>
  );
}
