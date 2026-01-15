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
      
      {/* Promo Video Section */}
      <section className="py-20 bg-black">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl md:text-5xl font-bold text-white text-center mb-4">
            Experience The Collection
          </h2>
          <p className="text-gray-400 text-center mb-12 text-lg">
            Discover the future of urban streetwear
          </p>
          <div className="max-w-6xl mx-auto">
            <div className="relative aspect-video rounded-2xl overflow-hidden shadow-2xl border-4 border-white/10">
              <video
                className="w-full h-full object-cover"
                controls
                autoPlay
                muted
                loop
                playsInline
                poster="/placeholder.svg"
              >
                <source src="/promo-video.mp4" type="video/mp4" />
                <source src="/promo-video.webm" type="video/webm" />
                Your browser does not support the video tag.
              </video>
            </div>
          </div>
        </div>
      </section>
      
      <BrandsSection />
      <EcosystemSection />
      <HeritageSection />
      <Footer />
    </main>
  );
};

export default Index;
