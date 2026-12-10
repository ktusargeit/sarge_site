import React, { useState, useEffect } from 'react';
import { PROJECTS_DATA as initialProjects } from '../data/mockData';
import { Project } from '../types';
import { ArrowUpRight, ChevronRight, ChevronLeft, Image as ImageIcon, X, Maximize2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { db } from '../lib/firebase';
import { getCachedDoc } from '../lib/firebaseCache';
import { doc, getDoc } from 'firebase/firestore';
import { formatImageUrl, handleImageFallback } from '../lib/mediaUtils';

interface ProjectsSectionProps {
  onOpenJoinModal: () => void;
  initialProjectId?: string | null;
}

export const ProjectsSection: React.FC<ProjectsSectionProps> = ({ onOpenJoinModal, initialProjectId }) => {
  const [selectedProject, setSelectedProject] = useState<any | null>(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [cardImageIndices, setCardImageIndices] = useState<Record<string, number>>({});
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [projectsData, setProjectsData] = useState<Project[]>(initialProjects);

  // Sayfa açıldığında daima en tepeye kaydır
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, []);

  // Ana sayfadan belirli bir projeye tıklandığında otomatik detayını aç
  useEffect(() => {
    if (initialProjectId && projectsData.length > 0) {
      const match = projectsData.find((p: any) => p.id === initialProjectId);
      if (match) {
        setSelectedProject(match);
      }
    }
  }, [initialProjectId, projectsData]);

  // Helper to get all unique images (cover + gallery)
  const getProjectImages = (project: any): string[] => {
    if (!project) return [];
    const list: string[] = [];
    if (project.image && typeof project.image === 'string' && project.image.trim()) {
      list.push(project.image);
    }
    if (project.gallery && Array.isArray(project.gallery)) {
      project.gallery.forEach((url: string) => {
        if (url && typeof url === 'string' && url.trim() && !list.includes(url)) {
          list.push(url);
        }
      });
    }
    return list;
  };

  const selectedImages = selectedProject ? getProjectImages(selectedProject) : [];

  // Keyboard navigation & background scroll lock for modal & lightbox gallery
  useEffect(() => {
    if (!selectedProject) return;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isLightboxOpen) {
          setIsLightboxOpen(false);
        } else {
          setSelectedProject(null);
        }
      } else if (e.key === 'ArrowLeft' && selectedImages.length > 1) {
        setCurrentImageIndex((prev) => (prev === 0 ? selectedImages.length - 1 : prev - 1));
      } else if (e.key === 'ArrowRight' && selectedImages.length > 1) {
        setCurrentImageIndex((prev) => (prev === selectedImages.length - 1 ? 0 : prev + 1));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedProject, selectedImages.length, isLightboxOpen]);

  useEffect(() => {
    let isMounted = true;
    const fetchProjects = async () => {
      try {
        const snap = await getCachedDoc('content', 'projects_data');
        if (isMounted && snap.exists() && snap.data()?.data && Array.isArray(snap.data().data)) {
          setProjectsData(snap.data().data);
        }
      } catch (err) {
        console.warn('Could not fetch projects:', err);
      }
    };
    fetchProjects();
    return () => { isMounted = false; };
  }, []);

  return (
    <section className="py-6 sm:py-16 bg-[#09090b] text-[#E2E8F0] font-sans">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 space-y-6 sm:space-y-12">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-1.5 sm:space-y-3">
          <h2 className="text-lg sm:text-3xl lg:text-4xl font-extrabold text-[#F8FAFC] tracking-tight">
            Milli Teknoloji Hamlesi İmzalı Projelerimiz
          </h2>
          <p className="text-[11px] sm:text-sm text-[#94A3B8] leading-relaxed px-1 sm:px-0">
            Mühendislik öğrencilerimizin KTÜ Atölyelerinde tamamen özgün tasarım, analiz ve imalat aşamalarından geçirdiği otonom ve havacılık sistemleri.
          </p>
        </div>

        {/* Projects Grid or Empty State */}
        {projectsData.length === 0 ? (
          <div className="text-center py-8 sm:py-16 px-3 bg-white/[0.015] border border-white/[0.04] rounded-xl max-w-xl mx-auto">
            <h3 className="text-sm sm:text-lg font-bold text-white mb-1 sm:mb-2">Henüz Proje Eklenmedi</h3>
            <p className="text-[11px] sm:text-sm text-[#94A3B8]">
              Yönetim panelinden projelerinizi ekleyip anında yayınlayabilirsiniz.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-8">
          <AnimatePresence mode="popLayout">
            {projectsData.map((project) => {
              const projectImgs = getProjectImages(project);
              const activeCardIdx = cardImageIndices[project.id] || 0;
              const displayedImg = projectImgs[activeCardIdx] || projectImgs[0] || project.image;
              
              return (
                <motion.div
                  key={project.id}
                  layout
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.3 }}
                  onClick={() => {
                    setCurrentImageIndex(activeCardIdx < projectImgs.length ? activeCardIdx : 0);
                    setSelectedProject(project);
                  }}
                  className="bg-white/[0.015] hover:bg-white/[0.035] rounded-xl border border-white/[0.04] hover:border-white/[0.1] transition-all overflow-hidden flex flex-col group cursor-pointer"
                >
                  <div className="relative aspect-[16/9] bg-[#000000] overflow-hidden">
                    {displayedImg && displayedImg.trim() !== '' ? (
                      <img
                        src={formatImageUrl(displayedImg)}
                        alt={project.name}
                        className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
                        style={{ imageRendering: 'auto' }}
                        referrerPolicy="no-referrer"
                        onError={(e) => handleImageFallback(e, displayedImg)}
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-[#0d0e12] text-[#475569] p-3 text-center">
                        <ImageIcon className="w-6 h-6 sm:w-10 sm:h-10 opacity-30" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#18181b] via-transparent to-transparent opacity-70 pointer-events-none"></div>

                    {/* Multi-Photo Count Badge */}
                    {projectImgs.length > 1 && (
                      <div className="absolute top-2 right-2 sm:top-3 sm:right-3 bg-black/80 backdrop-blur-md px-2 sm:px-3 py-0.5 sm:py-1.5 rounded-full border border-white/20 flex items-center gap-1 sm:gap-1.5 text-[10px] sm:text-xs text-white font-medium z-10 shadow-xl">
                        <ImageIcon className="w-2.5 sm:w-3.5 h-2.5 sm:h-3.5 text-slate-300" />
                        <span>{activeCardIdx + 1} / {projectImgs.length}</span>
                      </div>
                    )}

                    {/* Card-level Arrow Buttons to Switch Photos Directly on the Card */}
                    {projectImgs.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setCardImageIndices((prev) => {
                              const curr = prev[project.id] || 0;
                              const next = curr === 0 ? projectImgs.length - 1 : curr - 1;
                              return { ...prev, [project.id]: next };
                            });
                          }}
                          className="absolute left-1.5 sm:left-2.5 top-1/2 -translate-y-1/2 p-1 sm:p-2 rounded-full bg-black/75 hover:bg-zinc-700 text-white transition-all z-20 backdrop-blur-md border border-white/20 shadow-xl hover:scale-110 active:scale-95"
                          title="Önceki Fotoğraf"
                        >
                          <ChevronLeft className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setCardImageIndices((prev) => {
                              const curr = prev[project.id] || 0;
                              const next = (curr + 1) % projectImgs.length;
                              return { ...prev, [project.id]: next };
                            });
                          }}
                          className="absolute right-1.5 sm:right-2.5 top-1/2 -translate-y-1/2 p-1 sm:p-2 rounded-full bg-black/75 hover:bg-zinc-700 text-white transition-all z-20 backdrop-blur-md border border-white/20 shadow-xl hover:scale-110 active:scale-95"
                          title="Sonraki Fotoğraf"
                        >
                          <ChevronRight className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
                        </button>

                        {/* Dot indicators on card */}
                        <div className="absolute bottom-2 sm:bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1 z-20 bg-black/70 px-1.5 py-0.5 rounded-full backdrop-blur-sm border border-white/10">
                          {projectImgs.map((_, dotIdx) => (
                            <button
                              key={dotIdx}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setCardImageIndices((prev) => ({ ...prev, [project.id]: dotIdx }));
                              }}
                              className={`h-1 rounded-full transition-all ${dotIdx === activeCardIdx ? 'bg-white w-2.5 sm:w-3.5' : 'bg-white/40 w-1 sm:w-1.5 hover:bg-white/70'}`}
                              title={`Fotoğraf ${dotIdx + 1}`}
                            />
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                  
                  <div className="p-3.5 sm:p-6 space-y-1.5 sm:space-y-3">
                    {project.categoryLabel && (
                      <span className="text-[9px] sm:text-[11px] text-slate-400 font-sans font-semibold uppercase tracking-wider block">
                        {project.categoryLabel}
                      </span>
                    )}
                    <h3 className="text-sm sm:text-xl font-bold text-white font-sans group-hover:text-slate-100 transition-colors">
                      {project.name}
                    </h3>
                    <p className="text-[11px] sm:text-sm text-[#94A3B8] line-clamp-2 sm:line-clamp-3 leading-relaxed">
                      {project.shortDesc || project.fullDesc}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
        )}

      </div>
    
      {/* DETAILED PROJECT MODAL VIEW (Horizontal Split: Image Left, Info Right) */}
      <AnimatePresence>
        {selectedProject && (
          <div 
            onClick={() => setSelectedProject(null)}
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md overflow-hidden overscroll-contain"
          >
            <motion.div 
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-5xl bg-[#111114] rounded-2xl border border-white/[0.08] shadow-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 max-h-[86vh]"
            >
              {/* LEFT SIDE: Photo Stage */}
              <div className="lg:col-span-6 bg-black/90 relative flex flex-col justify-between min-h-[240px] sm:min-h-[320px] lg:min-h-[480px] border-b lg:border-b-0 lg:border-r border-white/[0.06]">
                <div className="relative flex-1 flex items-center justify-center overflow-hidden p-3 sm:p-5">
                  {selectedImages.length > 0 ? (
                    <>
                      <img 
                        src={formatImageUrl(selectedImages[currentImageIndex])} 
                        alt={selectedProject.name} 
                        onClick={() => setIsLightboxOpen(true)}
                        className="max-w-full max-h-[300px] lg:max-h-[420px] object-contain cursor-zoom-in rounded" 
                        style={{ imageRendering: 'auto' }}
                        referrerPolicy="no-referrer"
                        onError={(e) => handleImageFallback(e, selectedImages[currentImageIndex])}
                      />

                      {selectedImages.length > 1 && (
                        <>
                          <button 
                            type="button"
                            onClick={(e) => { 
                              e.stopPropagation(); 
                              setCurrentImageIndex((prev) => (prev === 0 ? selectedImages.length - 1 : prev - 1)); 
                            }}
                            className="absolute left-3 top-1/2 -translate-y-1/2 p-2 bg-black/70 hover:bg-black/90 text-white rounded-full transition-colors border border-white/10"
                            title="Önceki Fotoğraf"
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </button>
                          <button 
                            type="button"
                            onClick={(e) => { 
                              e.stopPropagation(); 
                              setCurrentImageIndex((prev) => (prev === selectedImages.length - 1 ? 0 : prev + 1)); 
                            }}
                            className="absolute right-3 top-1/2 -translate-y-1/2 p-2 bg-black/70 hover:bg-black/90 text-white rounded-full transition-colors border border-white/10"
                            title="Sonraki Fotoğraf"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </>
                      )}

                      <button 
                        type="button"
                        onClick={() => setIsLightboxOpen(true)} 
                        className="absolute top-3 right-3 p-2 bg-black/70 hover:bg-black/90 text-zinc-300 hover:text-white rounded-lg transition-colors border border-white/10"
                        title="Tam Ekran Görüntüle"
                      >
                        <Maximize2 className="w-3.5 h-3.5" />
                      </button>
                    </>
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-zinc-500 text-xs">
                      Fotoğraf Bulunmuyor
                    </div>
                  )}
                </div>

                {/* Thumbnail strip if multiple images */}
                {selectedImages.length > 1 && (
                  <div className="flex items-center gap-2 px-4 py-3 border-t border-white/[0.06] overflow-x-auto bg-black/60">
                    {selectedImages.map((gImg, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setCurrentImageIndex(idx)}
                        className={`w-14 aspect-video rounded overflow-hidden shrink-0 border transition-all ${
                          idx === currentImageIndex
                            ? 'border-blue-500 opacity-100'
                            : 'border-white/10 opacity-50 hover:opacity-90'
                        }`}
                      >
                        <img
                          src={formatImageUrl(gImg)}
                          alt={`Fotoğraf ${idx + 1}`}
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                          onError={(e) => handleImageFallback(e, gImg)}
                          loading="lazy"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* RIGHT SIDE: Clean Info */}
              <div className="lg:col-span-6 p-5 sm:p-8 overflow-y-auto overscroll-contain max-h-[52vh] lg:max-h-[86vh] flex flex-col justify-between space-y-6">
                <div className="space-y-5">
                  {/* Top Bar: Category & Close */}
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-[11px] font-medium tracking-wider uppercase text-blue-400/90">
                      <span>{selectedProject.categoryLabel || 'PROJE'}</span>
                      {selectedProject.code && (
                        <>
                          <span className="text-zinc-600">·</span>
                          <span className="text-zinc-400 font-mono">{selectedProject.code}</span>
                        </>
                      )}
                    </div>
                    <button 
                      type="button"
                      onClick={() => setSelectedProject(null)} 
                      className="p-1.5 text-zinc-400 hover:text-white hover:bg-white/[0.06] rounded-lg transition-colors cursor-pointer"
                      title="Kapat (ESC)"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Title & Inline Metadata */}
                  <div className="space-y-2">
                    <h2 className="text-xl sm:text-2xl font-bold text-white leading-tight">
                      {selectedProject.name}
                    </h2>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-400">
                      {selectedProject.status && (
                        <span>{selectedProject.status}</span>
                      )}
                      {selectedProject.competition && (
                        <span>· {selectedProject.competition}</span>
                      )}
                      {(selectedProject.achievement || selectedProject.featured) && (
                        <span className="text-amber-300/90">· {selectedProject.achievement || selectedProject.featured}</span>
                      )}
                    </div>
                  </div>

                  {/* Description */}
                  <p className="text-zinc-300 leading-relaxed whitespace-pre-wrap text-xs sm:text-sm">
                    {selectedProject.fullDesc || selectedProject.shortDesc}
                  </p>

                  {/* Story (if present) */}
                  {selectedProject.story && (
                    <div className="border-l-2 border-white/15 pl-3.5 py-0.5 space-y-1">
                      <span className="text-[10px] uppercase tracking-wider text-zinc-500 font-semibold block">
                        Geliştirme Hikayesi
                      </span>
                      <p className="text-zinc-400 leading-relaxed whitespace-pre-wrap text-xs italic">
                        {selectedProject.story}
                      </p>
                    </div>
                  )}

                  {/* Specs Table (Hairline rows, zero boxes) */}
                  {selectedProject.specs && selectedProject.specs.length > 0 && (
                    <div className="space-y-2 pt-1">
                      <h3 className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                        Teknik Özellikler
                      </h3>
                      <div className="divide-y divide-white/[0.06] border-t border-white/[0.06]">
                        {selectedProject.specs.map((spec: any, i: number) => (
                          <div key={i} className="flex justify-between items-start gap-4 py-2 text-xs">
                            <span className="text-zinc-400 shrink-0">{spec.label || `Özellik ${i+1}`}</span>
                            <span className="text-zinc-100 font-medium text-right break-words">{spec.value}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Bottom Action Buttons */}
                <div className="pt-4 flex items-center justify-between gap-3 border-t border-white/[0.06]">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedProject(null);
                      onOpenJoinModal();
                    }}
                    className="px-4 py-2 bg-[#0d3b8c] hover:bg-[#154eb8] text-white rounded text-xs font-medium tracking-wider uppercase transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Topluluğa Katıl</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedProject(null)}
                    className="px-4 py-2 bg-white/[0.04] hover:bg-white/[0.08] text-zinc-300 hover:text-white rounded text-xs font-medium transition-colors cursor-pointer"
                  >
                    Kapat
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Full-Screen HD Lightbox Modal */}
      <AnimatePresence>
        {isLightboxOpen && selectedImages.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsLightboxOpen(false)}
            className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-xl flex items-center justify-center p-2 sm:p-4 select-none"
          >
            {/* Top Toolbar */}
            <div className="absolute top-3 left-3 right-3 sm:top-4 sm:left-6 sm:right-6 flex items-center justify-between z-20 pointer-events-none">
              <div className="bg-black/80 border border-white/10 px-3 py-1.5 sm:px-4 sm:py-2 rounded-full text-xs sm:text-sm text-white font-medium flex items-center gap-2 pointer-events-auto shadow-2xl">
                <ImageIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-zinc-300" />
                <span className="truncate max-w-[200px] sm:max-w-none">{selectedProject?.name} ({currentImageIndex + 1}/{selectedImages.length})</span>
              </div>
              <button
                type="button"
                onClick={() => setIsLightboxOpen(false)}
                className="p-2 sm:p-3 bg-black/80 hover:bg-zinc-700 text-white rounded-full transition-all pointer-events-auto shadow-2xl border border-white/10 hover:scale-105"
                title="Kapat (ESC)"
              >
                <X className="w-5 h-5 sm:w-6 sm:h-6" />
              </button>
            </div>

            {/* Previous Image Arrow */}
            {selectedImages.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setCurrentImageIndex((prev) => (prev === 0 ? selectedImages.length - 1 : prev - 1));
                }}
                className="absolute left-2 sm:left-6 top-1/2 -translate-y-1/2 p-2.5 sm:p-4 bg-black/80 hover:bg-zinc-700 text-white rounded-full transition-all z-20 backdrop-blur-md shadow-2xl border border-white/20 hover:scale-110 active:scale-95"
                title="Önceki Fotoğraf"
              >
                <ChevronLeft className="w-5 h-5 sm:w-8 sm:h-8" />
              </button>
            )}

            {/* Next Image Arrow */}
            {selectedImages.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setCurrentImageIndex((prev) => (prev === selectedImages.length - 1 ? 0 : prev + 1));
                }}
                className="absolute right-2 sm:right-6 top-1/2 -translate-y-1/2 p-2.5 sm:p-4 bg-black/80 hover:bg-zinc-700 text-white rounded-full transition-all z-20 backdrop-blur-md shadow-2xl border border-white/20 hover:scale-110 active:scale-95"
                title="Sonraki Fotoğraf"
              >
                <ChevronRight className="w-5 h-5 sm:w-8 sm:h-8" />
              </button>
            )}

            {/* Full Ultra-HD Image */}
            <div 
              onClick={(e) => e.stopPropagation()} 
              className="max-w-[96vw] max-h-[82vh] flex items-center justify-center p-1"
            >
              <img
                src={formatImageUrl(selectedImages[currentImageIndex])}
                alt={selectedProject?.name || "Fotoğraf"}
                className="max-w-full max-h-[82vh] object-contain rounded-lg shadow-2xl transition-all duration-300"
                style={{ imageRendering: 'auto' }}
                referrerPolicy="no-referrer"
                onError={(e) => handleImageFallback(e, selectedImages[currentImageIndex])}
              />
            </div>

            {/* Bottom Keyboard Hint */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/75 px-4 py-1.5 rounded-full border border-white/10 text-[11px] sm:text-xs text-slate-300 pointer-events-none hidden sm:flex items-center gap-2 shadow-2xl">
              <span>Fotoğraflar için <strong>← Sol</strong> / <strong>Sağ →</strong> ok tuşları</span>
              <span className="text-slate-500">&bull;</span>
              <span>Çıkış: <strong>ESC</strong></span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};