import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Features from "@/components/Features";
import HowItWorks from "@/components/HowItWorks";
import ClosingCTA from "@/components/ClosingCTA";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1">
        <div className="mx-auto w-full max-w-[1500px] px-4 sm:px-6 lg:px-8">
          <Hero />
        </div>
        <div className="mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-8">
          <Features />
          <HowItWorks />
          <ClosingCTA />
        </div>
      </main>
      <Footer />
    </div>
  );
}
