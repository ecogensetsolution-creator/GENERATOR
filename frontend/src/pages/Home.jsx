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
import { homeSectionContent } from '../homeContent.js';

export default function Home() {
  const content = usePageContent('home');
  const section = (name) => homeSectionContent(name, content.homeSections);
  return <main className="home-page">
    <HomeHero heading={content.heading} subtitle={content.subtitle} section={section('hero')} />
    <EnergyWasteSection section={section('rentals')} />
    <DemandIntroSection body={content.body} section={section('intro')} />
    <ProcessStepsSection section={section('steps')} />
    <WhyExergySection section={section('options')} />
    <CaseStudySection section={section('featured')} />
    <CollaboratorsSection section={section('applications')} />
    <NewsSection section={section('events')} />
    <MissionSection section={section('mission')} />
  </main>;
}
