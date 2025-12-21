import Navbar from '@/components/Navbar';
import HeroSection from '@/components/HeroSection';
import BrandsSection from '@/components/BrandsSection';
import EcosystemSection from '@/components/EcosystemSection';
import HeritageSection from '@/components/HeritageSection';
import Footer from '@/components/Footer';

const Index = () => {
  return (
    <main className="relative bg-background min-h-screen">
      <Navbar />
      <HeroSection />
      <BrandsSection />
      <EcosystemSection />
      <HeritageSection />
      <Footer />
    </main>
  );
};

export default Index;
