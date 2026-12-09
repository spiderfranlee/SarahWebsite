import React, { useState, useEffect } from "react";
import Header from "./components/Header";
import Hero from "./components/Hero";
import BiographyView from "./components/BiographyView";
import EventsView, { EventTabType } from "./components/EventsView";
import MediaView, { MediaTabType } from "./components/MediaView";
import ReviewsView from "./components/ReviewsView";
import ContactView from "./components/ContactView";
import Footer from "./components/Footer";
import MediaModal from "./components/MediaModal";
import FloatingAudioPlayer from "./components/FloatingAudioPlayer";
import { audioRecordings, mediaShowcase } from "./data";
import { AudioTrack, MediaItem } from "./types";
import { playAriaAudio, stopAriaAudio } from "./utils/audioSynth";

// Main Sarah Guilmartin Lavery Hero Image
const HERO_IMAGE = "https://pub-84dd5a431965456da7d85a0e76ea51a7.r2.dev/Sarah%20Lavery_CHD_9049%20export.jpg";

// About Sarah Section Portrait Image
const ABOUT_PORTRAIT_IMAGE = "https://pub-84dd5a431965456da7d85a0e76ea51a7.r2.dev/Sarah%20Lavery_CHD_8868%20export.jpg";

export default function App() {
  const [activeSection, setActiveSection] = useState<string>("home");
  const [activeEventTab, setActiveEventTab] = useState<EventTabType>("upcoming");
  const [contactInquiryType, setContactInquiryType] = useState<string>("Wedding Ceremony & Reception");

  const [selectedMedia, setSelectedMedia] = useState<MediaItem | null>(null);
  const [isMediaModalOpen, setIsMediaModalOpen] = useState(false);

  // Audio Player State
  const [currentTrack, setCurrentTrack] = useState<AudioTrack>(audioRecordings[0]);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [showFloatingPlayer, setShowFloatingPlayer] = useState<boolean>(false);

  // Handle section navigation with smooth scrolling and tab switching
  const [activeMediaTab, setActiveMediaTab] = useState<MediaTabType>("all");

  const scrollToElement = (elementId: string) => {
    const element = document.getElementById(elementId);
    if (element) {
      const yOffset = -75; // Header offset
      const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  };

  const handleNavigate = (sectionId: string, eventTab?: EventTabType, mediaTab?: MediaTabType) => {
    // Normalize aliases
    const targetId = sectionId === "biography" ? "about" : (sectionId === "events" || sectionId === "schedule") ? "engagements" : sectionId;
    setActiveSection(targetId);

    if (eventTab) {
      setActiveEventTab(eventTab);
    }
    if (mediaTab) {
      setActiveMediaTab(mediaTab);
    }

    if (targetId === "home") {
      window.history.replaceState(null, "", window.location.pathname);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    // Keep shareable deep-link hash synchronized with active section/service tab
    const nextHash =
      eventTab === "weddings"
        ? "#weddings"
        : eventTab === "funeral"
          ? "#funerals"
          : eventTab === "corporate"
            ? "#corporate"
            : mediaTab === "gallery"
              ? "#gallery"
              : `#${targetId}`;
    window.history.replaceState(null, "", nextHash);

    const scrollTargetId = mediaTab === "gallery" ? "gallery" : targetId;
    const element = document.getElementById(scrollTargetId) || document.getElementById(targetId);
    if (element) {
      scrollToElement(element.id);
    }
  };

  // Support direct deep links like /#weddings, /#funerals, /#corporate, /#gallery, /#contact
  useEffect(() => {
    const applyHashRoute = () => {
      const hash = window.location.hash.replace(/^#/, "").toLowerCase();
      if (!hash) return;

      if (hash === "weddings") {
        setActiveSection("engagements");
        setActiveEventTab("weddings");
        setTimeout(() => scrollToElement("engagements"), 100);
      } else if (hash === "funerals" || hash === "funeral") {
        setActiveSection("engagements");
        setActiveEventTab("funeral");
        setTimeout(() => scrollToElement("engagements"), 100);
      } else if (hash === "corporate") {
        setActiveSection("engagements");
        setActiveEventTab("corporate");
        setTimeout(() => scrollToElement("engagements"), 100);
      } else if (hash === "gallery") {
        setActiveSection("media");
        setActiveMediaTab("gallery");
        setTimeout(() => scrollToElement("gallery"), 100);
      } else if (["about", "biography", "media", "engagements", "events", "reviews", "contact"].includes(hash)) {
        const normalized = hash === "biography" ? "about" : hash === "events" ? "engagements" : hash;
        setActiveSection(normalized);
        setTimeout(() => scrollToElement(normalized), 100);
      }
    };

    applyHashRoute();
    window.addEventListener("hashchange", applyHashRoute);
    return () => window.removeEventListener("hashchange", applyHashRoute);
  }, []);

  const handleNavigateToContactWithInquiry = (inquiryType?: string) => {
    if (inquiryType) {
      setContactInquiryType(inquiryType);
    }
    handleNavigate("contact");
  };

  // Track active section during scroll
  useEffect(() => {
    const handleScroll = () => {
      const sections = ["home", "about", "media", "engagements", "reviews", "contact"];
      const scrollPosition = window.scrollY + 140;

      for (const sectionId of sections) {
        const element = document.getElementById(sectionId === "home" ? "hero-section" : sectionId);
        if (element) {
          const top = element.offsetTop;
          const height = element.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            setActiveSection(sectionId);
            break;
          }
        }
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Audio Playback handler
  const handleTogglePlayTrack = (track?: AudioTrack) => {
    const targetTrack = track || currentTrack;
    
    if (isPlaying && currentTrack.id === targetTrack.id) {
      stopAriaAudio();
      setIsPlaying(false);
    } else {
      setCurrentTrack(targetTrack);
      setIsPlaying(true);
      setShowFloatingPlayer(true);
      playAriaAudio(targetTrack.title);
    }
  };

  // Open Media Modal
  const handleSelectMedia = (item: MediaItem) => {
    setSelectedMedia(item);
    setIsMediaModalOpen(true);
  };

  return (
    <div className="bg-[#FAF8F5] text-stone-900 min-h-screen font-sans selection:bg-gold-200 selection:text-navy-950 overflow-x-hidden antialiased">
      {/* Top Header Navigation matching requested headings */}
      <Header
        activeSection={activeSection}
        activeEventTab={activeEventTab}
        activeMediaTab={activeMediaTab}
        onNavigate={handleNavigate}
      />

      {/* Main Content Flow */}
      <main>
        {/* 1. Home - Hero Presentation */}
        <Hero
          heroImage={HERO_IMAGE}
          onNavigate={handleNavigate}
        />

        {/* 2. About - Artistic Profile, Education & Press Kit */}
        <BiographyView portraitImage={ABOUT_PORTRAIT_IMAGE} />

        {/* 3. Media - Audio Jukebox Player, Videos & Gallery */}
        <MediaView
          currentTrack={currentTrack}
          isPlaying={isPlaying}
          activeMediaTab={activeMediaTab}
          onTabChange={(tab) => setActiveMediaTab(tab)}
          onTogglePlay={handleTogglePlayTrack}
          onSelectMedia={handleSelectMedia}
        />

        {/* 4. Events - Upcoming Performances, Weddings, Funeral, Corporate */}
        <EventsView
          activeTab={activeEventTab}
          onTabChange={(tab) => setActiveEventTab(tab)}
          onNavigateToContact={handleNavigateToContactWithInquiry}
        />

        {/* Critical Reviews & Press Acclaim */}
        <ReviewsView />

        {/* 5. Contact - Worldwide Representation & Booking Form */}
        <ContactView initialInquiryType={contactInquiryType} />
      </main>

      {/* Footer */}
      <Footer onNavigate={handleNavigate} />

      {/* Media Modal Viewer */}
      <MediaModal
        isOpen={isMediaModalOpen}
        item={selectedMedia}
        onClose={() => {
          setIsMediaModalOpen(false);
          setSelectedMedia(null);
        }}
      />

      {/* Floating Audio Player when listening to an aria */}
      {showFloatingPlayer && (
        <FloatingAudioPlayer
          currentTrack={currentTrack}
          isPlaying={isPlaying}
          onTogglePlay={() => handleTogglePlayTrack()}
          onClose={() => {
            stopAriaAudio();
            setIsPlaying(false);
            setShowFloatingPlayer(false);
          }}
          onOpenVideo={() => {
            const matchedMedia = mediaShowcase.find(
              (m) => (currentTrack.youtubeId && m.youtubeId === currentTrack.youtubeId) || m.title.toLowerCase().includes(currentTrack.title.toLowerCase())
            );
            if (matchedMedia) {
              handleSelectMedia(matchedMedia);
            } else if (currentTrack.youtubeId || currentTrack.videoUrl) {
              handleSelectMedia({
                id: `track-${currentTrack.id}`,
                title: currentTrack.title,
                category: "Opera",
                type: "video",
                thumbnailUrl: currentTrack.youtubeId ? `https://i.ytimg.com/vi/${currentTrack.youtubeId}/hqdefault.jpg` : "",
                videoUrl: currentTrack.videoUrl,
                youtubeId: currentTrack.youtubeId,
                composer: currentTrack.composer,
                work: currentTrack.work,
                description: `Live vocal performance of ${currentTrack.title} (${currentTrack.work}) by soprano Sarah Guilmartin Lavery.`
              });
            }
          }}
        />
      )}
    </div>
  );
}
