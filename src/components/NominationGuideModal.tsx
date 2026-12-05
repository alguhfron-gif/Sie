import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Download,
  Film,
  Image as ImageIcon,
  X,
  Copy,
  Check,
  BookOpen,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  GUIDE_STEPS,
  TOTAL_VIDEO_DURATION,
  GUIDE_BANNER_SRC,
  GUIDE_NARRATION_AUDIO_SRC,
  GUIDE_VIDEO_MP4_SRC,
  GUIDE_VIDEO_FILENAME,
  WHATSAPP_GUIDE_TEXT,
  drawGuideVideoFrame,
  renderGuidePosterToCanvas,
} from '../utils/nominationGuideCanvas';
import { useModalBackHandler } from '../utils/useModalBackHandler';

interface NominationGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'video' | 'poster';
}

export const NominationGuideModal: React.FC<NominationGuideModalProps> = ({
  isOpen,
  onClose,
  initialMode = 'video',
}) => {
  useModalBackHandler(isOpen, onClose, 'nomination_petugas_guide_modal');

  const [activeTab, setActiveTab] = useState<'video' | 'poster'>(initialMode);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [playbackRate, setPlaybackRate] = useState<1 | 1.25>(1);
  const [posterDataUrl, setPosterDataUrl] = useState<string | null>(null);
  const [bannerImgLoaded, setBannerImgLoaded] = useState<boolean>(false);
  const [bannerLoadFailed, setBannerLoadFailed] = useState<boolean>(false);
  const [copiedGuideText, setCopiedGuideText] = useState<boolean>(false);

  // Video & Audio Playback State
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState<boolean>(false);

  const videoCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const posterCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const bannerImgRef = useRef<HTMLImageElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastFrameTsRef = useRef<number | null>(null);
  const timeRef = useRef<number>(0);

  // Reset mode when opened
  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialMode);
      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      setIsPlaying(!prefersReducedMotion);
    }
  }, [isOpen, initialMode]);

  // Preload banner illustration once
  useEffect(() => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      bannerImgRef.current = img;
      setBannerImgLoaded(true);
      setBannerLoadFailed(false);
    };
    img.onerror = () => {
      bannerImgRef.current = null;
      setBannerLoadFailed(true);
    };
    img.src = GUIDE_BANNER_SRC;
  }, []);

  // Determine current step index from currentTime
  const currentStepIndex = React.useMemo(() => {
    let elapsed = currentTime;
    for (let i = 0; i < GUIDE_STEPS.length; i++) {
      if (elapsed <= GUIDE_STEPS[i].duration || i === GUIDE_STEPS.length - 1) {
        return i;
      }
      elapsed -= GUIDE_STEPS[i].duration;
    }
    return 0;
  }, [currentTime]);

  const drawCurrentFrameOnce = useCallback((tSec: number) => {
    const canvas = videoCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      drawGuideVideoFrame(ctx, canvas.width, canvas.height, tSec, bannerImgRef.current);
    }
  }, []);

  const syncAudioElementTime = useCallback((tSec: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    try {
      audio.currentTime = Math.max(0, Math.min(tSec, TOTAL_VIDEO_DURATION - 0.05));
    } catch {
      // Ignore seek error before metadata loads
    }
  }, []);

  const attemptPlayNarration = useCallback(
    (forceUnmute = false) => {
      const audio = audioRef.current;
      if (!audio) return;
      if (forceUnmute) {
        setIsMuted(false);
        audio.muted = false;
      } else if (isMuted) {
        return;
      }
      audio.playbackRate = playbackRate;
      if (Math.abs(audio.currentTime - timeRef.current) > 0.25) {
        syncAudioElementTime(timeRef.current);
      }
      const p = audio.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          setAutoplayBlocked(false);
        }).catch(() => {
          setAutoplayBlocked(true);
        });
      }
    },
    [isMuted, playbackRate, syncAudioElementTime]
  );

  const jumpToStep = useCallback(
    (stepIdx: number) => {
      let startT = 0;
      for (let i = 0; i < stepIdx; i++) {
        startT += GUIDE_STEPS[i].duration;
      }
      const nextT = startT + 0.04;
      timeRef.current = nextT;
      setCurrentTime(nextT);
      lastFrameTsRef.current = null;
      syncAudioElementTime(nextT);
      drawCurrentFrameOnce(nextT);
      if (isPlaying && !isMuted) {
        attemptPlayNarration(false);
      }
    },
    [attemptPlayNarration, drawCurrentFrameOnce, isMuted, isPlaying, syncAudioElementTime]
  );

  // Sync <audio> element with modal/tab/play/mute/speed state
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.playbackRate = playbackRate;
    audio.muted = isMuted;

    if (!isOpen || activeTab !== 'video' || !isPlaying || isMuted) {
      if (!audio.paused) {
        audio.pause();
      }
      return;
    }

    attemptPlayNarration(false);
  }, [isOpen, activeTab, isPlaying, isMuted, playbackRate, attemptPlayNarration]);

  // Animation loop for interactive video canvas locked to narration audio clock
  useEffect(() => {
    if (!isOpen || activeTab !== 'video') {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      return;
    }

    const renderFrame = (ts: number) => {
      const canvas = videoCanvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          if (isPlaying) {
            const audio = audioRef.current;
            const audioDriving =
              Boolean(audio) &&
              !isMuted &&
              !audio!.paused &&
              !audio!.ended &&
              Number.isFinite(audio!.currentTime);

            if (audioDriving) {
              timeRef.current = audio!.currentTime;
              if (timeRef.current >= TOTAL_VIDEO_DURATION) {
                timeRef.current = 0;
                syncAudioElementTime(0);
              }
              setCurrentTime(timeRef.current);
            } else {
              if (lastFrameTsRef.current !== null) {
                const dt = Math.min(0.1, (ts - lastFrameTsRef.current) / 1000) * playbackRate;
                timeRef.current += dt;
                if (timeRef.current >= TOTAL_VIDEO_DURATION) {
                  timeRef.current = 0;
                  if (!isMuted) syncAudioElementTime(0);
                }
                setCurrentTime(timeRef.current);
              }
            }
            lastFrameTsRef.current = ts;
          } else {
            lastFrameTsRef.current = null;
          }

          drawGuideVideoFrame(
            ctx,
            canvas.width,
            canvas.height,
            timeRef.current,
            bannerImgRef.current
          );
        }
      }

      if (isPlaying) {
        rafRef.current = requestAnimationFrame(renderFrame);
      }
    };

    drawCurrentFrameOnce(timeRef.current);

    if (isPlaying) {
      lastFrameTsRef.current = null;
      rafRef.current = requestAnimationFrame(renderFrame);
    }

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    };
  }, [isOpen, activeTab, isPlaying, playbackRate, isMuted, bannerImgLoaded, drawCurrentFrameOnce, syncAudioElementTime]);

  // Render high-res Poster PNG whenever poster tab is viewed or banner finishes loading
  useEffect(() => {
    if (!isOpen || activeTab !== 'poster') return;
    const canvas = posterCanvasRef.current || document.createElement('canvas');
    posterCanvasRef.current = canvas;
    renderGuidePosterToCanvas(canvas, bannerImgRef.current);
    try {
      setPosterDataUrl(canvas.toDataURL('image/png'));
    } catch (err) {
      console.warn('Poster toDataURL notice:', err);
    }
  }, [isOpen, activeTab, bannerImgLoaded]);

  const triggerBlobDownload = useCallback((url: string, fileName: string) => {
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.rel = 'noopener';
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    window.setTimeout(() => {
      if (a.parentNode) a.parentNode.removeChild(a);
    }, 1000);
  }, []);

  const handleDownloadPosterPng = () => {
    const canvas = posterCanvasRef.current || document.createElement('canvas');
    posterCanvasRef.current = canvas;
    renderGuidePosterToCanvas(canvas, bannerImgRef.current);

    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      triggerBlobDownload(url, 'Gambar_Petunjuk_Pengisian_Nominasi_Alumni_Sidogiri.png');
      window.setTimeout(() => URL.revokeObjectURL(url), 15000);
    }, 'image/png');
  };

  const handleCopyGuideText = () => {
    navigator.clipboard?.writeText(WHATSAPP_GUIDE_TEXT);
    setCopiedGuideText(true);
    setTimeout(() => setCopiedGuideText(false), 3000);
  };

  if (!isOpen) return null;

  const formatSec = (s: number) => {
    const secs = Math.floor(s);
    const mm = String(Math.floor(secs / 60)).padStart(2, '0');
    const ss = String(secs % 60).padStart(2, '0');
    return `${mm}:${ss}`;
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#24211c]/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="bg-[#efede7] rounded-3xl max-w-5xl w-full shadow-2xl border border-[#c3b68b]/70 overflow-hidden flex flex-col max-h-[94vh] my-auto">
        {/* Top Sidogiri Tricolor Bar */}
        <div aria-hidden="true" className="grid grid-cols-[26%_1fr_8%] h-1.5 w-full shrink-0">
          <span className="bg-[#8a7c4c]"></span>
          <span className="bg-[#e5e2da]"></span>
          <span className="bg-[#7c7b77]"></span>
        </div>

        {/* Header Bar */}
        <div className="bg-white px-5 sm:px-6 py-4 border-b border-[rgba(36,33,28,0.1)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
          <div className="flex items-center space-x-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#f2eee3] border border-[#c3b68b]/50 text-[#8a7c4c] flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-extrabold text-[#24211c] truncate">
                Video &amp; Gambar Petunjuk Pengisian Nominasi Alumni
              </h2>
              <p className="text-xs text-[#675c37] font-medium truncate">
                Panduan Resmi Petugas Cabang Khidmah (Alumni) · Milad Ke-290 Sidogiri
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Mode Switcher */}
            <div className="flex items-center p-1 bg-[#efede7] rounded-xl border border-[#dcd7cb]">
              <button
                type="button"
                onClick={() => setActiveTab('video')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center space-x-1.5 transition cursor-pointer whitespace-nowrap shrink-0 ${
                  activeTab === 'video'
                    ? 'bg-[#8a7c4c] text-white shadow-2xs'
                    : 'text-[#4a463e] hover:text-[#24211c]'
                }`}
              >
                <Film className="w-3.5 h-3.5" />
                <span>Video Tutorial</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('poster')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center space-x-1.5 transition cursor-pointer whitespace-nowrap shrink-0 ${
                  activeTab === 'poster'
                    ? 'bg-[#8a7c4c] text-white shadow-2xs'
                    : 'text-[#4a463e] hover:text-[#24211c]'
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>Gambar Poster</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-xl bg-[#faf8f4] hover:bg-[#f2eee3] border border-[#dcd7cb] text-[#7c7b77] hover:text-[#24211c] flex items-center justify-center transition cursor-pointer shrink-0"
              title="Tutup Panduan"
              aria-label="Tutup Panduan"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {activeTab === 'video' ? (
            <div className="space-y-4">
              {/* HD 16:9 Animated Video Player Canvas */}
              <div className="bg-[#24211c] rounded-2xl overflow-hidden border border-[#c3b68b]/40 shadow-md">
                <audio
                  ref={audioRef}
                  src={GUIDE_NARRATION_AUDIO_SRC}
                  preload="auto"
                  onEnded={() => {
                    timeRef.current = 0;
                    setCurrentTime(0);
                    syncAudioElementTime(0);
                    if (isPlaying && !isMuted) {
                      attemptPlayNarration(false);
                    }
                  }}
                />
                <div className="relative w-full aspect-video bg-[#efede7]">
                  <canvas
                    ref={videoCanvasRef}
                    width={1280}
                    height={720}
                    onClick={() => {
                      if (autoplayBlocked && isPlaying) {
                        attemptPlayNarration(true);
                        return;
                      }
                      setIsPlaying((p) => !p);
                    }}
                    className="w-full h-full block cursor-pointer"
                  />

                  {autoplayBlocked && isPlaying && !isMuted && (
                    <button
                      type="button"
                      onClick={() => attemptPlayNarration(true)}
                      className="absolute bottom-4 right-4 px-3.5 py-2 bg-[#24211c]/90 hover:bg-[#24211c] text-[#efede7] border border-[#c3b68b] rounded-xl text-xs font-bold flex items-center space-x-2 shadow-lg transition cursor-pointer whitespace-nowrap"
                    >
                      <Volume2 className="w-4 h-4 text-[#c3b68b]" />
                      <span>Aktifkan Suara Panduan</span>
                    </button>
                  )}
                </div>

                {/* Video Player Controls */}
                <div className="bg-[#24211c] text-white px-4 py-3 space-y-3">
                  {/* Scrubbable Progress Bar */}
                  <div className="flex items-center space-x-3">
                    <span className="font-mono text-[11px] text-[#c3b68b] tabular-nums shrink-0">
                      {formatSec(currentTime)}
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={TOTAL_VIDEO_DURATION}
                      step={0.05}
                      value={currentTime}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        timeRef.current = val;
                        setCurrentTime(val);
                        syncAudioElementTime(val);
                        drawCurrentFrameOnce(val);
                      }}
                      className="flex-1 accent-[#8a7c4c] cursor-pointer h-1.5"
                      aria-label="Garis waktu video panduan"
                    />
                    <span className="font-mono text-[11px] text-[#a9a7a2] tabular-nums shrink-0">
                      {formatSec(TOTAL_VIDEO_DURATION)}
                    </span>
                  </div>

                  {/* Playback & Export Buttons */}
                  <div className="flex flex-wrap items-center justify-between gap-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          if (autoplayBlocked && isPlaying && !isMuted) {
                            attemptPlayNarration(true);
                            return;
                          }
                          setIsPlaying((p) => !p);
                        }}
                        className="px-3.5 py-2 bg-[#8a7c4c] hover:bg-[#675c37] text-white rounded-xl text-xs font-bold flex items-center space-x-1.5 transition cursor-pointer whitespace-nowrap shrink-0"
                      >
                        {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                        <span>{isPlaying ? 'Jeda' : 'Putar'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          timeRef.current = 0;
                          setCurrentTime(0);
                          syncAudioElementTime(0);
                          drawCurrentFrameOnce(0);
                          setIsPlaying(true);
                          if (!isMuted) {
                            attemptPlayNarration(false);
                          }
                        }}
                        className="px-3 py-2 bg-white/10 hover:bg-white/20 text-[#efede7] rounded-xl text-xs font-semibold flex items-center space-x-1.5 transition cursor-pointer whitespace-nowrap shrink-0"
                        title="Ulangi video dari awal"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Ulangi</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          const nextMuted = !isMuted;
                          setIsMuted(nextMuted);
                          setAutoplayBlocked(false);
                          if (!nextMuted && isPlaying) {
                            window.setTimeout(() => attemptPlayNarration(true), 0);
                          }
                        }}
                        className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center space-x-1.5 transition cursor-pointer whitespace-nowrap shrink-0 ${
                          isMuted
                            ? 'bg-white/10 hover:bg-white/20 text-[#a9a7a2]'
                            : 'bg-white/15 hover:bg-white/25 text-[#c3b68b]'
                        }`}
                        title={isMuted ? 'Aktifkan suara panduan' : 'Bisukan suara panduan'}
                      >
                        {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                        <span>{isMuted ? 'Bisu' : 'Suara'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPlaybackRate((r) => (r === 1 ? 1.25 : 1))}
                        className="px-2.5 py-2 bg-white/10 hover:bg-white/20 text-[#c3b68b] rounded-xl text-xs font-mono font-bold transition cursor-pointer whitespace-nowrap shrink-0"
                        title="Kecepatan putar video"
                      >
                        {playbackRate}x
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={handleCopyGuideText}
                        className="px-3 py-2 bg-white/10 hover:bg-white/20 text-[#efede7] rounded-xl text-xs font-bold flex items-center space-x-1.5 transition cursor-pointer whitespace-nowrap shrink-0"
                      >
                        {copiedGuideText ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedGuideText ? 'Teks Panduan Disalin' : 'Salin Teks WA'}</span>
                      </button>

                      <a
                        href={GUIDE_VIDEO_MP4_SRC}
                        download={GUIDE_VIDEO_FILENAME}
                        onClick={() => setIsPlaying(false)}
                        className="px-4 py-2 bg-emerald-700 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold flex items-center space-x-1.5 transition cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Unduh Video</span>
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              {/* Quick Step Navigator */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                {GUIDE_STEPS.map((step, idx) => {
                  const isActive = idx === currentStepIndex;
                  return (
                    <button
                      key={step.number}
                      type="button"
                      onClick={() => jumpToStep(idx)}
                      className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                        isActive
                          ? 'bg-[#8a7c4c] text-white border-[#675c37] shadow-2xs'
                          : 'bg-white hover:bg-[#faf8f4] text-[#24211c] border-[#dcd7cb]'
                      }`}
                    >
                      <div className="text-[10px] font-bold opacity-80 tabular-nums">
                        Langkah 0{step.number}
                      </div>
                      <div className="text-xs font-extrabold truncate mt-0.5">
                        {step.shortTitle}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Top Action Strip for Poster */}
              <div className="bg-white border border-[#dcd7cb] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <h3 className="text-sm font-extrabold text-[#24211c]">
                    Poster Petunjuk Pengisian Nominasi Alumni (Siap Bagikan via WhatsApp)
                  </h3>
                  <p className="text-xs text-[#675c37]">
                    Gambar beresolusi tinggi (1080 × 1540 px) berisi ringkasan 6 langkah khusus cabang Khidmah (Alumni).
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleCopyGuideText}
                    className="px-3.5 py-2 bg-[#faf8f4] hover:bg-[#f2eee3] text-[#24211c] border border-[#dcd7cb] rounded-xl text-xs font-bold flex items-center space-x-1.5 transition cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {copiedGuideText ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5 text-[#8a7c4c]" />}
                    <span>{copiedGuideText ? 'Teks Disalin!' : 'Salin Teks Panduan (WA)'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadPosterPng}
                    className="px-4 py-2 bg-[#8a7c4c] hover:bg-[#675c37] text-white rounded-xl text-xs font-extrabold flex items-center space-x-1.5 transition cursor-pointer shadow-2xs whitespace-nowrap shrink-0"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Unduh Gambar Poster (.png)</span>
                  </button>
                </div>
              </div>

              {/* Poster Image Preview */}
              <div className="bg-white rounded-2xl border border-[#dcd7cb] p-3 sm:p-5 flex flex-col items-center">
                {posterDataUrl ? (
                  <img
                    src={posterDataUrl}
                    alt="Poster Petunjuk Pengisian Nominasi untuk Petugas"
                    referrerPolicy="no-referrer"
                    className="w-full max-w-2xl h-auto rounded-xl border border-[#dcd7cb] shadow-sm"
                  />
                ) : (
                  <div className="w-full max-w-2xl aspect-[1080/1540] rounded-xl bg-gradient-to-b from-[#faf8f4] to-[#efede7] border border-[#dcd7cb] flex flex-col items-center justify-center p-8 text-center space-y-3">
                    <BookOpen className="w-10 h-10 text-[#8a7c4c]" />
                    <p className="text-sm font-bold text-[#24211c]">
                      Menyiapkan pratinjau poster petunjuk pengisian...
                    </p>
                  </div>
                )}

                {bannerLoadFailed && (
                  <p className="text-[11px] text-[#7c7b77] mt-2">
                    Poster dirender menggunakan tata letak tipografi resmi Sidogiri.
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
