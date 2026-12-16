import Hero from "@/components/sections/Hero";
import About from "@/components/sections/About";
import Interlude from "@/components/sections/Interlude";
import Signature from "@/components/sections/Signature";
import Pricing from "@/components/sections/Pricing";
import Gallery from "@/components/sections/Gallery";
import Reviews from "@/components/sections/Reviews";
import Practical from "@/components/sections/Practical";
import GiftCard from "@/components/sections/GiftCard";

export default function Home() {
  return (
    <>
      <Hero />
      <About />
      <Interlude />
      <Signature />
      <Pricing />
      <Gallery />
      <Reviews />
      <Practical />
      <GiftCard />
    </>
  );
}
