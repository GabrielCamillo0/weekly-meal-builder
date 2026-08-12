import {
  Nav,
  Hero,
  StopDeciding,
  SmartOverlap,
  BuiltAroundWeek,
  CookOnce,
  EverythingOrganized,
  Pricing,
  Faq,
  Footer,
} from "@/components/landing";

export default function Home() {
  return (
    <div className="flex min-h-full flex-col bg-zinc-950 text-zinc-50">
      <Nav />
      <main className="flex-1">
        <Hero />
        <StopDeciding />
        <SmartOverlap />
        <BuiltAroundWeek />
        <CookOnce />
        <EverythingOrganized />
        <Pricing />
        <Faq />
      </main>
      <Footer />
    </div>
  );
}
