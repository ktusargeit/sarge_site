import React, { useState, useEffect } from 'react';
import { NavTab } from '../types';
import { NEWS_DATA, PROJECTS_DATA } from '../data/mockData';
import { db } from '../lib/firebase';
import { getCachedDoc } from '../lib/firebaseCache';
import { doc, getDoc } from 'firebase/firestore';
import { 
  ArrowRight, ChevronRight
} from 'lucide-react';
import { BackgroundMedia, parseBackgroundMedia, isVideoMedia } from './BackgroundMedia';
import { formatImageUrl, handleImageFallback } from '../lib/mediaUtils';
export { parseBackgroundMedia };
export type { ParsedMedia } from './BackgroundMedia';

interface HeroProps {
  setActiveTab: (tab: NavTab) => void;
  onSelectProject?: (projectId: string) => void;
}

export const Hero: React.FC<HeroProps> = ({ setActiveTab, onSelectProject }) => {
  const latestNews = NEWS_DATA[0];
    const [visionMission, setVisionMission] = useState({
    vision: 'Milli teknoloji hamlesi vizyonu doğrultusunda, savunma sanayii ve havacılık alanında dünyayla rekabet edebilecek yüksek teknolojili ve yenilikçi projeler üreten öncü bir Ar-Ge merkezi olmak.',
    mission: 'Mühendis adayı gençlerimizi teorik ve pratik eğitimlerle donatarak, takım ruhu ve disiplin içerisinde yerli projelere imza atan, nitelikli ve etik değerlere bağlı mühendisler olarak sektöre kazandırmak.'
  });
  const [projectsData, setProjectsData] = useState<any[]>(PROJECTS_DATA);
  const [spotlights, setSpotlights] = useState<any[]>([]);
  const [heroBannerBg, setHeroBannerBg] = useState<string>(() => {
    try {
      return localStorage.getItem('sarge_hero_banner_bg') || '';
    } catch {
      return '';
    }
  });
  const [heroBgError, setHeroBgError] = useState(false);
  const [statsData, setStatsData] = useState([
    { id: '1', value: '2', label: 'Büyük Ulusal & Uluslararası Başarı' },
    { id: '3', value: '120+', label: 'Aktif Mühendis Adayı' },
    { id: '4', value: '800+', label: 'Saat Başarılı Test Uçuşu' }
  ]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        let bannerLoaded = false;
        try {
          const bRes = await fetch('/api/content/site_banners');
          if (bRes.ok) {
            const bJson = await bRes.json();
            if (bJson && typeof bJson === 'object' && 'heroBannerBg' in bJson) {
              const val = bJson.heroBannerBg || '';
              setHeroBannerBg(val);
              try {
                if (val) localStorage.setItem('sarge_hero_banner_bg', val);
                else localStorage.removeItem('sarge_hero_banner_bg');
              } catch {}
              bannerLoaded = true;
            }
          }
        } catch {}

        if (!bannerLoaded) {
          const bSnap = await getCachedDoc('content', 'site_banners');
          if (bSnap.exists() && bSnap.data()) {
            const val = bSnap.data().heroBannerBg || '';
            setHeroBannerBg(val);
            try {
              if (val) localStorage.setItem('sarge_hero_banner_bg', val);
              else localStorage.removeItem('sarge_hero_banner_bg');
            } catch {}
            bannerLoaded = true;
          } else {
            const sSnap = await getCachedDoc('content', 'site_settings');
            if (sSnap.exists() && sSnap.data()) {
              const val = sSnap.data().heroBannerBg || '';
              setHeroBannerBg(val);
              try {
                if (val) localStorage.setItem('sarge_hero_banner_bg', val);
                else localStorage.removeItem('sarge_hero_banner_bg');
              } catch {}
            }
          }
        }
        const pSnap = await getCachedDoc('content', 'projects_data');
        if (pSnap.exists() && pSnap.data().data) {
          setProjectsData(pSnap.data().data);
        }
        const vmSnap = await getCachedDoc('content', 'homepage_vision_mission');
        if (vmSnap.exists() && vmSnap.data()) {
          setVisionMission(vmSnap.data() as any);
        }
        const sSnap = await getCachedDoc('content', 'spotlights');
        if (sSnap.exists() && sSnap.data().data && sSnap.data().data.length > 0) {
          setSpotlights(sSnap.data().data);
        } else {
          setSpotlights([
            { title: "Savaşan İHA", desc: "TEKNOFEST 2023 Savaşan İHA yarışmasında otonom it dalaşı ve hedef tespiti görevlerini başarıyla tamamlayarak finalist oldu.", year: "2023", rank: "Türkiye Finalisti" },
            { title: "Yüksek İrtifa Roket", desc: "3000 metre irtifa hedefine başarıyla ulaşan özgün tasarım roketimiz ile TEKNOFEST 2022'de finale kalma başarısı gösterildi.", year: "2022", rank: "Türkiye Finalisti" },
            { title: "TÜBİTAK 2242", desc: "Üniversite Öğrencileri Araştırma Proje Yarışmaları Savunma, Uzay ve Havacılık kategorisinde üstün başarı.", year: "2021", rank: "Bölge 1.si" }
          ]);
        }

        const stSnap = await getCachedDoc('content', 'homepage_stats');
        if (stSnap.exists() && stSnap.data().stats) {
          const stData = stSnap.data().stats.filter((s: any) => s.id !== '2');
          setStatsData(stData);
        }
      } catch (err) {
        console.warn(err);
        setSpotlights([
          { title: "Savaşan İHA", desc: "TEKNOFEST 2023 Savaşan İHA yarışmasında otonom it dalaşı ve hedef tespiti görevlerini başarıyla tamamlayarak finalist oldu.", year: "2023", rank: "Türkiye Finalisti" },
          { title: "Yüksek İrtifa Roket", desc: "3000 metre irtifa hedefine başarıyla ulaşan özgün tasarım roketimiz ile TEKNOFEST 2022'de finale kalma başarısı gösterildi.", year: "2022", rank: "Türkiye Finalisti" },
          { title: "TÜBİTAK 2242", desc: "Üniversite Öğrencileri Araştırma Proje Yarışmaları Savunma, Uzay ve Havacılık kategorisinde üstün başarı.", year: "2021", rank: "Bölge 1.si" }
        ]);
        setVisionMission({
          vision: 'Milli teknoloji hamlesi vizyonu doğrultusunda, savunma sanayii ve havacılık alanında dünyayla rekabet edebilecek yüksek teknolojili ve yenilikçi projeler üreten öncü bir Ar-Ge merkezi olmak.',
          mission: 'Mühendis adayı gençlerimizi teorik ve pratik eğitimlerle donatarak, takım ruhu ve disiplin içerisinde yerli projelere imza atan, nitelikli ve etik değerlere bağlı mühendisler olarak sektöre kazandırmak.'
        });
      }
    };
    fetchData();
  }, []);

  

  return (
    <div className="bg-[#09090b] text-[#E2E8F0] font-sans">
      {/* Full-Bleed Hero Section */}
      <section className="relative w-full min-h-[100svh] flex flex-col items-center justify-center text-center overflow-hidden bg-gradient-to-b from-[#0b1322] via-[#111a2c] to-[#09090b] px-4">
        {heroBannerBg && heroBannerBg.trim() !== '' && (
          <BackgroundMedia url={heroBannerBg} alt="KTÜ SARGE" gradientOverlay={false} />
        )}

        {/* Atmospheric vignette & seamless bottom fade */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/25 to-[#09090b] pointer-events-none select-none" />

        {/* Centered Headline + Single Primary CTA */}
        <div className="relative z-10 max-w-4xl mx-auto flex flex-col items-center space-y-5 sm:space-y-6">
          <h1 className="flex flex-col items-center w-full">
            <span className="text-3xl xs:text-4xl sm:text-6xl md:text-7xl lg:text-[100px] font-black tracking-tight sm:tracking-tighter text-white font-sans uppercase leading-tight sm:leading-none drop-shadow-2xl max-w-full break-words">
              KTÜ SARGE
            </span>
            <span className="text-[11px] sm:text-sm lg:text-base font-medium text-white/75 tracking-[0.22em] uppercase mt-2 sm:mt-3">
              Geleceğin Savunma Teknolojileri
            </span>
          </h1>

          <button
            onClick={() => setActiveTab('projects')}
            className="mt-2 px-6 py-2.5 rounded bg-[#0d3b8c] hover:bg-[#154eb8] text-white text-[11px] sm:text-xs font-medium tracking-[0.1em] uppercase transition-colors cursor-pointer"
          >
            PROJELERİMİZ
          </button>
        </div>
      </section>

      {/* Content Below the Fold - Subtle, low-contrast grouped layout */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-24 space-y-16 sm:space-y-24">

        {/* Intro & Vision / Mission */}
        <div className="space-y-8 sm:space-y-10">
          <p className="text-xs sm:text-base text-[#94A3B8] leading-relaxed max-w-3xl font-normal">
            Karadeniz Teknik Üniversitesi bünyesinde; havacılık, savunma sanayii ve otonom sistemler alanında milli mühendislik vizyonuyla çalışan bağımsız Ar-Ge ve inovasyon merkezi.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-8">
            <div className="bg-white/[0.015] hover:bg-white/[0.03] border border-white/[0.04] p-6 sm:p-9 rounded-xl transition-colors">
              <h3 className="text-base sm:text-lg font-bold text-white mb-2.5">
                Vizyonumuz
              </h3>
              <p className="text-xs sm:text-sm text-[#94A3B8] leading-relaxed">
                {visionMission.vision}
              </p>
            </div>
            <div className="bg-white/[0.015] hover:bg-white/[0.03] border border-white/[0.04] p-6 sm:p-9 rounded-xl transition-colors">
              <h3 className="text-base sm:text-lg font-bold text-white mb-2.5">
                Misyonumuz
              </h3>
              <p className="text-xs sm:text-sm text-[#94A3B8] leading-relaxed">
                {visionMission.mission}
              </p>
            </div>
          </div>
        </div>

        {/* Featured Projects Grid */}
        <div className="space-y-6 sm:space-y-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-2 pb-3 border-b border-white/[0.06]">
            <div>
              <h2 className="text-lg sm:text-2xl font-bold text-white tracking-tight">
                Öne Çıkan Projelerimiz
              </h2>
              <p className="text-xs sm:text-sm text-[#94A3B8] mt-1">
                Kulübümüz bünyesinde geliştirilen savunma, havacılık ve yapay zeka projeleri.
              </p>
            </div>
            <button
              onClick={() => setActiveTab('projects')}
              className="text-[11px] sm:text-xs font-medium tracking-wider uppercase text-white/70 hover:text-white flex items-center gap-1 group cursor-pointer transition-colors"
            >
              <span>Tüm Projeleri Gör</span>
              <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {(() => {
              const featured = projectsData.filter((p) => p.isFeatured);
              const listToDisplay = featured.length > 0 ? featured : projectsData;
              return listToDisplay.slice(0, 3).map((proj) => {
                const projectImg =
                  proj.image ||
                  proj.imageUrl ||
                  proj.coverImage ||
                  (Array.isArray(proj.gallery) && proj.gallery.length > 0
                    ? typeof proj.gallery[0] === 'string'
                      ? proj.gallery[0]
                      : proj.gallery[0]?.url
                    : '') ||
                  '';

                return (
                  <div
                    key={proj.id}
                    onClick={() => {
                      if (onSelectProject) {
                        onSelectProject(proj.id);
                      } else {
                        setActiveTab('projects');
                      }
                    }}
                    className="bg-white/[0.015] hover:bg-white/[0.035] border border-white/[0.04] hover:border-white/[0.1] rounded-xl overflow-hidden transition-all flex flex-col justify-between group cursor-pointer"
                  >
                    <div className="aspect-video w-full overflow-hidden bg-black/50 relative">
                      {projectImg && projectImg.trim() !== '' ? (
                        <img
                          src={formatImageUrl(projectImg)}
                          alt={proj.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90 group-hover:opacity-100"
                          referrerPolicy="no-referrer"
                          onError={(e) => handleImageFallback(e, projectImg)}
                          loading="lazy"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#0e1d38] via-[#091326] to-[#14264d]">
                          <span className="text-xs font-semibold tracking-widest uppercase text-white/30">KTÜ SARGE</span>
                        </div>
                      )}
                    </div>
                    
                    <div className="p-4 sm:p-6 flex-1 flex flex-col justify-between space-y-4">
                      <div className="space-y-1.5">
                        <h3 className="text-sm sm:text-base font-bold text-white group-hover:text-blue-400 transition-colors">
                          {proj.name}
                        </h3>
                        <p className="text-xs sm:text-sm text-[#94A3B8] line-clamp-2 leading-relaxed">
                          {proj.shortDesc || proj.fullDesc}
                        </p>
                      </div>
                      <div className="pt-2 flex items-center justify-between text-[11px] sm:text-xs font-medium text-white/60 group-hover:text-white transition-colors">
                        <span>Detayları İncele</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  </div>
                );
              });
            })()}
          </div>
        </div>

        {/* Wall of Fame - Başarılarımız */}
        <div className="space-y-6 sm:space-y-8">
          <div className="flex items-end justify-between pb-3 border-b border-white/[0.06]">
            <h2 className="text-lg sm:text-2xl font-bold text-white tracking-tight">
              Dereceler & Finalistlik
            </h2>
          </div>

          <div
            className={`grid grid-cols-1 gap-4 sm:gap-6 ${
              spotlights.length % 2 === 0 && spotlights.length % 3 !== 0
                ? 'md:grid-cols-2'
                : 'md:grid-cols-3'
            }`}
          >
            {spotlights.map((ach, i) => (
              <div
                key={i}
                className="bg-white/[0.015] hover:bg-white/[0.03] border border-white/[0.04] p-5 sm:p-7 rounded-xl space-y-2.5 transition-colors flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-medium">
                    <span className="text-blue-400/85 tracking-wider">{ach.year}</span>
                    <span className="text-[#94A3B8]">{ach.rank}</span>
                  </div>
                  <h3 className="text-sm sm:text-lg font-bold text-white">
                    {ach.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#94A3B8] leading-relaxed">
                    {ach.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};

