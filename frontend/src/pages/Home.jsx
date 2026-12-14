import HomeHero from '../components/home/sections/HomeHero.jsx';
import EnergyWasteSection from '../components/home/sections/EnergyWasteSection.jsx';
import DemandIntroSection from '../components/home/sections/DemandIntroSection.jsx';
import ProcessStepsSection from '../components/home/sections/ProcessStepsSection.jsx';
import WhyExergySection from '../components/home/sections/WhyExergySection.jsx';
import CaseStudySection from '../components/home/sections/CaseStudySection.jsx';
import CollaboratorsSection from '../components/home/sections/CollaboratorsSection.jsx';
import NewsSection from '../components/home/sections/NewsSection.jsx';
import MissionSection from '../components/home/sections/MissionSection.jsx';
import { usePageContent } from '../pageContent.js';

export default function Home() {
  const content = usePageContent('home');
  return <main className="home-page">
    <HomeHero heading={content.heading} subtitle={content.subtitle} />
    <EnergyWasteSection />
    <DemandIntroSection body={content.body} />
    <ProcessStepsSection />
    <WhyExergySection />
    <CaseStudySection />
    <CollaboratorsSection />
    <NewsSection />
    <MissionSection />
  </main>;
}
