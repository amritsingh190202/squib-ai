'use client';

// Presentation generator with visual slide preview and database persistence
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Presentation, 
  Loader2, 
  Sparkles, 
  ChevronLeft, 
  ChevronRight,
  Download,
  Maximize2,
  Minimize2,
  Play
} from 'lucide-react';
import { GlassCard, Button, Input } from '@/components/ui';
import { cn } from '@/lib/utils';
import { useGenerations } from '@/lib/db-hooks';

interface Slide {
  slideNumber: number;
  title: string;
  subtitle?: string;
  bullets: string[];
  speakerNotes?: string;
  layout: 'title' | 'content' | 'bullets' | 'twoColumn' | 'conclusion';
}

interface GeneratedPresentation {
  topic: string;
  slideCount: number;
  style: string;
  slides: Slide[];
  createdAt: string;
}

export function PresentationGenerator() {
  const [topic, setTopic] = useState('');
  const [slideCount, setSlideCount] = useState(8);
  const [style, setStyle] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [presentation, setPresentation] = useState<GeneratedPresentation | null>(null);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isPresentMode, setIsPresentMode] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Database hook
  const { createGeneration } = useGenerations('presentation');

  const handleGenerate = async () => {
    if (!topic.trim()) return;

    setIsGenerating(true);
    setError(null);
    setPresentation(null);
    setCurrentSlide(0);

    try {
      const response = await fetch('/api/presentations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, slideCount, style }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate presentation');
      }

      setPresentation(data.presentation);
      
      // Save to database
      try {
        await createGeneration(
          'presentation',
          `${topic} (${slideCount} slides${style ? ', ' + style : ''})`,
          JSON.stringify(data.presentation.slides),
          `Presentation: ${topic}`
        );
      } catch (dbError) {
        console.warn('Failed to save presentation to database:', dbError);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsGenerating(false);
    }
  };

  const nextSlide = () => {
    if (presentation && currentSlide < presentation.slides.length - 1) {
      setCurrentSlide(currentSlide + 1);
    }
  };

  const prevSlide = () => {
    if (currentSlide > 0) {
      setCurrentSlide(currentSlide - 1);
    }
  };

  const goToSlide = (index: number) => {
    setCurrentSlide(index);
  };

  const downloadPresentation = () => {
    if (!presentation) return;
    
    // Create HTML content for the presentation
    const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <title>${presentation.topic}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: system-ui, -apple-system, sans-serif; background: #0f172a; color: white; }
    .slide { min-height: 100vh; display: flex; flex-direction: column; justify-content: center; padding: 60px; page-break-after: always; }
    .slide.title { text-align: center; background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); }
    .slide.title h1 { font-size: 4rem; margin-bottom: 1rem; background: linear-gradient(135deg, #06b6d4, #8b5cf6); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
    .slide.title h2 { font-size: 1.5rem; color: #94a3b8; }
    .slide h1 { font-size: 2.5rem; margin-bottom: 2rem; color: #06b6d4; }
    .slide ul { list-style: none; font-size: 1.5rem; }
    .slide li { padding: 0.75rem 0; padding-left: 2rem; position: relative; color: #e2e8f0; }
    .slide li::before { content: "→"; position: absolute; left: 0; color: #06b6d4; }
    .slide.conclusion { text-align: center; background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%); }
    .notes { position: fixed; bottom: 20px; left: 20px; right: 20px; background: rgba(0,0,0,0.8); padding: 15px; border-radius: 8px; font-size: 0.9rem; color: #94a3b8; }
    @media print { .notes { display: none; } }
  </style>
</head>
<body>
  ${presentation.slides.map(slide => `
    <div class="slide ${slide.layout}">
      <h1>${slide.title}</h1>
      ${slide.subtitle ? `<h2>${slide.subtitle}</h2>` : ''}
      ${slide.bullets.length > 0 ? `
        <ul>
          ${slide.bullets.map(b => `<li>${b}</li>`).join('')}
        </ul>
      ` : ''}
      ${slide.speakerNotes ? `<div class="notes">${slide.speakerNotes}</div>` : ''}
    </div>
  `).join('')}
</body>
</html>`;

    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${presentation.topic.replace(/\s+/g, '_')}_presentation.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  const togglePresentMode = () => {
    setIsPresentMode(!isPresentMode);
    if (!isPresentMode) {
      setIsFullscreen(true);
    }
  };

  // Render a single slide
  const renderSlide = (slide: Slide, isPreview = false) => {
    const baseClasses = cn(
      'relative overflow-hidden rounded-xl transition-all duration-300',
      isPreview ? 'aspect-[16/9]' : 'aspect-[16/9] w-full',
      isPresentMode && !isPreview ? 'fixed inset-0 z-50 rounded-none' : ''
    );

    const contentClasses = cn(
      'absolute inset-0 flex flex-col p-8',
      slide.layout === 'title' || slide.layout === 'conclusion' 
        ? 'items-center justify-center text-center' 
        : 'justify-start pt-16'
    );

    return (
      <div className={baseClasses}>
        {/* Slide Background */}
        <div className={cn(
          'absolute inset-0',
          slide.layout === 'title' 
            ? 'bg-gradient-to-br from-slate-900 via-violet-950 to-slate-900'
            : slide.layout === 'conclusion'
            ? 'bg-gradient-to-br from-cyan-950 via-slate-900 to-slate-950'
            : 'bg-gradient-to-br from-slate-900 to-slate-800'
        )}>
          {/* Decorative elements */}
          <div className="absolute top-0 right-0 w-1/3 h-1/3 bg-cyan-500/10 blur-[100px] rounded-full" />
          <div className="absolute bottom-0 left-0 w-1/4 h-1/4 bg-violet-500/10 blur-[80px] rounded-full" />
        </div>

        {/* Slide Number */}
        <div className="absolute top-4 right-4 text-slate-500 text-sm font-medium">
          {slide.slideNumber} / {presentation?.slides.length}
        </div>

        {/* Content */}
        <div className={contentClasses}>
          {slide.layout === 'title' ? (
            <>
              <h1 className="text-4xl md:text-6xl font-bold mb-4 bg-gradient-to-r from-cyan-400 to-violet-400 bg-clip-text text-transparent">
                {slide.title}
              </h1>
              {slide.subtitle && (
                <p className="text-xl md:text-2xl text-slate-400">{slide.subtitle}</p>
              )}
            </>
          ) : slide.layout === 'conclusion' ? (
            <>
              <div className="mb-6">
                <Sparkles className="h-16 w-16 text-cyan-400 mx-auto" />
              </div>
              <h1 className="text-4xl md:text-5xl font-bold mb-4 text-white">
                {slide.title}
              </h1>
              {slide.subtitle && (
                <p className="text-xl text-slate-400">{slide.subtitle}</p>
              )}
              {slide.bullets.length > 0 && (
                <ul className="mt-8 space-y-2 text-lg text-slate-300">
                  {slide.bullets.map((bullet, i) => (
                    <li key={i}>{bullet}</li>
                  ))}
                </ul>
              )}
            </>
          ) : (
            <>
              <h2 className="text-2xl md:text-4xl font-bold mb-8 text-cyan-400">
                {slide.title}
              </h2>
              {slide.subtitle && (
                <p className="text-lg text-slate-400 mb-6">{slide.subtitle}</p>
              )}
              {slide.bullets.length > 0 && (
                <ul className="space-y-4 text-lg md:text-xl text-slate-200">
                  {slide.bullets.map((bullet, i) => (
                    <motion.li 
                      key={i}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.1 }}
                      className="flex items-start gap-3"
                    >
                      <span className="text-cyan-400 mt-1">→</span>
                      <span>{bullet}</span>
                    </motion.li>
                  ))}
                </ul>
              )}
            </>
          )}
        </div>

        {/* Speaker Notes (only in edit mode) */}
        {!isPresentMode && slide.speakerNotes && (
          <div className="absolute bottom-0 left-0 right-0 bg-slate-950/90 p-3 border-t border-white/10">
            <p className="text-xs text-slate-400">
              <span className="text-cyan-400 font-medium">Notes: </span>
              {slide.speakerNotes}
            </p>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className={cn(
      "mx-auto max-w-6xl space-y-6 p-6",
      isFullscreen && presentation && "fixed inset-0 z-40 max-w-none bg-slate-950 p-4"
    )}>
      {/* Header - hide in fullscreen mode */}
      {!isFullscreen && (
        <motion.div
          className="text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600">
            <Presentation className="h-7 w-7 text-white" />
          </div>
          <h1 className="mb-2 text-3xl font-bold text-white">
            Presentation Generator
          </h1>
          <p className="text-slate-400">
            Create professional slides in seconds with AI
          </p>
        </motion.div>
      )}

      {/* Input form - hide when presentation is generated in fullscreen */}
      {(!presentation || !isFullscreen) && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <GlassCard className="space-y-4" glowOnHover glowColor="violet">
            <Input
              label="Presentation Topic"
              placeholder="e.g., Introduction to Machine Learning"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-300">
                  Number of Slides
                </label>
                <input
                  type="range"
                  min={4}
                  max={15}
                  value={slideCount}
                  onChange={(e) => setSlideCount(Number(e.target.value))}
                  className="w-full accent-violet-500"
                />
                <div className="mt-1 flex justify-between text-sm text-slate-400">
                  <span>4</span>
                  <span className="font-medium text-violet-400">{slideCount} slides</span>
                  <span>15</span>
                </div>
              </div>

              <Input
                label="Style (optional)"
                placeholder="e.g., Technical, Creative, Academic"
                value={style}
                onChange={(e) => setStyle(e.target.value)}
              />
            </div>

            <Button
              onClick={handleGenerate}
              disabled={!topic.trim() || isGenerating}
              className="w-full"
              glow
            >
              {isGenerating ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Generating Slides...
                </>
              ) : (
                <>
                  <Sparkles className="h-5 w-5" />
                  Generate Presentation
                </>
              )}
            </Button>
          </GlassCard>
        </motion.div>
      )}

      {/* Error */}
      <AnimatePresence>
        {error && (
          <motion.div
            className="rounded-lg bg-red-500/10 border border-red-500/30 p-4 text-red-400"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            {error}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Generated Slides */}
      <AnimatePresence>
        {presentation && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            {/* Controls */}
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-white">{presentation.topic}</h2>
              <div className="flex gap-2">
                <Button variant="secondary" size="sm" onClick={togglePresentMode}>
                  <Play className="h-4 w-4" />
                  {isPresentMode ? 'Exit Present' : 'Present'}
                </Button>
                <Button variant="secondary" size="sm" onClick={toggleFullscreen}>
                  {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
                </Button>
                <Button variant="secondary" size="sm" onClick={downloadPresentation}>
                  <Download className="h-4 w-4" />
                  Download
                </Button>
              </div>
            </div>

            {/* Main Slide View */}
            <div className="relative">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentSlide}
                  initial={{ opacity: 0, x: 50 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -50 }}
                  transition={{ duration: 0.3 }}
                >
                  {renderSlide(presentation.slides[currentSlide])}
                </motion.div>
              </AnimatePresence>

              {/* Navigation Arrows */}
              <button
                onClick={prevSlide}
                disabled={currentSlide === 0}
                className={cn(
                  "absolute left-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-slate-800/80 text-white transition-all",
                  currentSlide === 0 ? "opacity-30 cursor-not-allowed" : "hover:bg-slate-700"
                )}
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                onClick={nextSlide}
                disabled={currentSlide === presentation.slides.length - 1}
                className={cn(
                  "absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-slate-800/80 text-white transition-all",
                  currentSlide === presentation.slides.length - 1 ? "opacity-30 cursor-not-allowed" : "hover:bg-slate-700"
                )}
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </div>

            {/* Slide Thumbnails */}
            <div className="flex gap-2 overflow-x-auto pb-2">
              {presentation.slides.map((slide, index) => (
                <button
                  key={index}
                  onClick={() => goToSlide(index)}
                  className={cn(
                    "flex-shrink-0 w-32 rounded-lg overflow-hidden border-2 transition-all",
                    currentSlide === index 
                      ? "border-cyan-500 shadow-lg shadow-cyan-500/25" 
                      : "border-transparent hover:border-white/20"
                  )}
                >
                  <div className="aspect-[16/9] bg-slate-800 p-2 relative">
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-xs text-slate-400 font-medium">{slide.slideNumber}</span>
                    </div>
                    <p className="text-[8px] text-white truncate relative z-10">{slide.title}</p>
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Present Mode Overlay */}
      {isPresentMode && presentation && (
        <div 
          className="fixed inset-0 z-50 bg-slate-950 cursor-pointer"
          onClick={(e) => {
            const rect = (e.target as HTMLElement).getBoundingClientRect();
            const x = e.clientX - rect.left;
            if (x > rect.width / 2) {
              nextSlide();
            } else {
              prevSlide();
            }
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight' || e.key === ' ') nextSlide();
            if (e.key === 'ArrowLeft') prevSlide();
            if (e.key === 'Escape') setIsPresentMode(false);
          }}
          tabIndex={0}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={currentSlide}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="h-full w-full flex items-center justify-center p-8"
            >
              <div className="w-full max-w-6xl">
                {renderSlide(presentation.slides[currentSlide])}
              </div>
            </motion.div>
          </AnimatePresence>
          
          {/* Exit button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              setIsPresentMode(false);
            }}
            className="absolute top-4 right-4 p-2 rounded-lg bg-slate-800/50 text-white hover:bg-slate-700"
          >
            <Minimize2 className="h-5 w-5" />
          </button>
          
          {/* Progress bar */}
          <div className="absolute bottom-4 left-4 right-4">
            <div className="h-1 bg-slate-800 rounded-full">
              <div 
                className="h-full bg-cyan-500 rounded-full transition-all duration-300"
                style={{ width: `${((currentSlide + 1) / presentation.slides.length) * 100}%` }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
