import { Building2, Cog, Sparkles, Globe, Link, Radio, Rocket } from 'lucide-react';
import brandStreetz from '@/assets/brand-streetz.jpg';
import brandDez from '@/assets/brand-dez.jpg';
import brandJanai from '@/assets/brand-janai.jpg';
import brandStrz from '@/assets/brand-strz.jpg';
import brandHardware from '@/assets/brand-hardware.jpg';
import brandMedia from '@/assets/brand-media.jpg';
import brandFuture from '@/assets/brand-future.jpg';

export interface CleanUIBrand {
  id: string;
  title: string;
  subtitle: string;
  tagline: string;
  description: string;
  image: string;
  color: string;
  category: string;
  iconName: 'Building2' | 'Cog' | 'Sparkles' | 'Globe' | 'Link' | 'Radio' | 'Rocket';
}

export const brandIcons = {
  Building2,
  Cog,
  Sparkles,
  Globe,
  Link,
  Radio,
  Rocket,
};

export const cleanUIBrands: CleanUIBrand[] = [
  {
    id: "streetz-wear",
    title: "STREETZ WEAR™",
    subtitle: "Core Fashion Division",
    tagline: "Built from the Block Worn by the World",
    description: "The flagship line that started it all - authentic streetwear with industrial edge",
    image: brandStreetz,
    color: "#8B4513",
    category: "streetwear",
    iconName: "Building2"
  },
  {
    id: "dez-streetz",
    title: "DEZ STREETZ™",
    subtitle: "Tactical / Industrial Line",
    tagline: "Built for the Grind",
    description: "Heavy-duty workwear meets street fashion - engineered for durability",
    image: brandDez,
    color: "#A0522D",
    category: "tactical",
    iconName: "Cog"
  },
  {
    id: "janai-lynn",
    title: "JANAI LYNN™",
    subtitle: "Luxury / Lifestyle Division",
    tagline: "For the Quiet Power That Moves Cities",
    description: "Elevated streetwear for the sophisticated urban professional",
    image: brandJanai,
    color: "#CD853F",
    category: "luxury",
    iconName: "Sparkles"
  },
  {
    id: "strz-wear",
    title: "STRZ WEAR™",
    subtitle: "Essential / Global Street Line",
    tagline: "STRZ Never Sleep",
    description: "24/7 essentials for the global street culture movement",
    image: brandStrz,
    color: "#D2691E",
    category: "essentials",
    iconName: "Globe"
  },
  {
    id: "hardware-division",
    title: "THE HARDWARE DIVISION",
    subtitle: "Across All CLEAN-UI Brands",
    tagline: "Shared Design DNA",
    description: "Accessories, buckles, zippers, and hardware that unify all divisions",
    image: brandHardware,
    color: "#B8860B",
    category: "hardware",
    iconName: "Link"
  },
  {
    id: "streetz-media",
    title: "STREETZ MEDIA™",
    subtitle: "Culture & Communication Arm",
    tagline: "Word From The Streetz — Where Truth Hits Harder Than Headlines",
    description: "The voice of CLEAN-UI - documenting and shaping street culture",
    image: brandMedia,
    color: "#DAA520",
    category: "media",
    iconName: "Radio"
  },
  {
    id: "future-expansions",
    title: "FUTURE EXPANSIONS",
    subtitle: "Concept Stage",
    tagline: "The Next Chapter of CLEAN-UI",
    description: "Performance Division, Atelier custom tailoring, Heirloom collectibles",
    image: brandFuture,
    color: "#F4A460",
    category: "future",
    iconName: "Rocket"
  }
];
