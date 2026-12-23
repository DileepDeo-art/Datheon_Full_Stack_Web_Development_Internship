import { useCallback, useEffect, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
import { navigation } from './data/navigation';
import { ProjectItem, projects } from './data/projects';
import { useReducedMotion } from './lib/hooks';
import { ThemeProvider } from './lib/theme';
import { CinematicPreloader, LaunchTarget } from './components/preloader/CinematicPreloader';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { HeroSection } from './components/sections/HeroSection';
import { AboutSection } from './components/sections/AboutSection';
import { FeaturedProjects } from './components/projects/FeaturedProjects';
import { ProjectArchive } from './components/projects/ProjectArchive';
import { ProjectDetailModal } from './components/projects/ProjectDetailModal';
import { ArsenalSection } from './components/sections/ArsenalSection';
import { JourneySection } from './components/sections/JourneySection';
import { GitHubSection } from './components/sections/GitHubSection';
import { ResumeSection } from './components/sections/ResumeSection';
import { ContactSection } from './components/sections/ContactSection';
import { NotFoundView } from './components/sections/NotFoundView';
import { CustomCursor } from './components/ui/CustomCursor';
import { ScrollProgress } from './components/ui/ScrollProgress';
import { BackToTop } from './components/ui/BackToTop';
import { NeuralTerminal } from './components/ui/NeuralTerminal';

const BASE_TITLE = 'DILEEP.DEO | Engineering Intelligence. Building the Unexpected.';

const isUnknownRoute = () => {
  const path = window.location.pathname;
  return path !== '/' && path !== '/index.html' && path !== '';
};

export function App() {
  const reducedMotion = useReducedMotion();
  const [showPreloader, setShowPreloader] = useState<boolean>(() => {
    if (isUnknownRoute()) return false;
    try {
      return sessionStorage.getItem('dileep-deo-intro-seen') !== '1';
    } catch {
      return true;
    }
  });
  const [isNotFound, setIsNotFound] = useState<boolean>(isUnknownRoute);
  const [activeSection, setActiveSection] = useState<string>('home');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  const handlePreloaderComplete = useCallback((target: LaunchTarget = 'home') => {
    setShowPreloader(false);
    try {
      sessionStorage.setItem('dileep-deo-intro-seen', '1');
    } catch {
      // ignore storage quota errors
    }
    if (target !== 'home') {
      window.setTimeout(() => {
        const el = document.getElementById(target);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 160);
    }
  }, []);

  const handleReplayIntro = useCallback(() => {
    try {
      sessionStorage.removeItem('dileep-deo-intro-seen');
    } catch {
      // ignore
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
    setShowPreloader(true);
  }, []);

  const handleSelectBySlug = useCallback((slug: string) => {
    const found = projects.find((p) => p.slug === slug);
    if (found) setSelectedProject(found);
  }, []);

  // Smooth scrolling via Lenis (disabled for reduced motion or modal open)
  useEffect(() => {
    if (reducedMotion || isNotFound || showPreloader) return;
    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
      touchMultiplier: 1.2,
    });

    lenis.on('scroll', ScrollTrigger.update);

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    return () => {
      window.cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, [reducedMotion, isNotFound, showPreloader]);

  // Active section observer + dynamic title
  useEffect(() => {
    if (isNotFound) {
      document.title = '404 — Lost in the Universe | DILEEP.DEO';
      return;
    }

    const sectionIds = navigation.map((n) => n.id);
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-32% 0px -48% 0px', threshold: [0.1, 0.3, 0.6] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [isNotFound]);

  useEffect(() => {
    if (selectedProject) {
      document.title = `${selectedProject.title} | DILEEP.DEO`;
      return;
    }
    if (isNotFound) return;
    document.title = BASE_TITLE;
  }, [selectedProject, isNotFound]);

  // Handle popstate for 404 recovery
  useEffect(() => {
    const onPop = () => setIsNotFound(isUnknownRoute());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  if (isNotFound) {
    return (
      <ThemeProvider>
        <CustomCursor />
        <NotFoundView
          onReturnHome={() => {
            window.history.pushState({}, '', '/');
            setIsNotFound(false);
          }}
        />
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider>
      <div className="relative min-h-screen bg-void text-ink-primary transition-colors duration-300">
        {/* Subtle grain overlay for cinematic luxury texture */}
        <div
          aria-hidden="true"
          className="noise-overlay pointer-events-none fixed inset-0 z-[100] opacity-75"
        />

        {/* Custom Desktop Cursor */}
        <CustomCursor />

        {/* Futuristic OS Boot Preloader */}
        {showPreloader && <CinematicPreloader onComplete={handlePreloaderComplete} />}

        {/* Floating Navigation & Scroll Progress */}
        <Navbar activeSection={activeSection} />
        <ScrollProgress activeSection={activeSection} />

        {/* Main Content */}
        <main>
          <HeroSection ready={!showPreloader} />
          <AboutSection />
          <FeaturedProjects onSelectProject={setSelectedProject} />
          <ProjectArchive onSelectProject={setSelectedProject} />
          <ArsenalSection />
          <JourneySection />
          <GitHubSection />
          <ResumeSection />
          <ContactSection />
        </main>

        <Footer onReplayIntro={handleReplayIntro} />

        {/* Interactive Extras */}
        <NeuralTerminal
          onSelectProject={handleSelectBySlug}
          onReplayIntro={handleReplayIntro}
        />
        <BackToTop />

        {/* Immersive Project Dossier Modal */}
        <ProjectDetailModal
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
          onNavigate={(p) => setSelectedProject(p)}
        />
      </div>
    </ThemeProvider>
  );
}

export default App;
