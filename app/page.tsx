'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { ArrowRight, Play, Check, Zap, Shield, Globe, MousePointer, Mic, Monitor, Share2, Layers, Sparkles, Video, Link2, FileVideo, ChevronDown, ChevronUp, Volume2, VolumeX, Subtitles, Camera, Pause, RotateCcw, Maximize2, Github, Code2, Lock, Eye, Download, ServerCog } from 'lucide-react';
import { motion } from 'framer-motion';
import { FeaturesGrid } from '@/components/landing/features';
import { SecurityComplianceSection } from '@/components/landing/security-compliance';
import CalendlyDialog from '@/components/CalendlyDialog';

// Video Comparison Component
function VideoComparison({ selectedLanguage }: { selectedLanguage: string }) {
  const [sliderPosition, setSliderPosition] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isLoadingVideo, setIsLoadingVideo] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const leftVideoRef = useRef<HTMLVideoElement>(null);
  const rightVideoRef = useRef<HTMLVideoElement>(null);
  const playPromisesRef = useRef<{ left?: Promise<void>; right?: Promise<void> }>({});

  // Map language to video URL
  const getEnhancedVideoUrl = (language: string) => {
    const videoMap: { [key: string]: string } = {
      'English': 'trimmed_enhanced.webm',
      'Spanish': 'trimmed_enhanced-es.webm',
      'French': 'trimmed_enhanced-fr.webm',
      'German': 'trimmed_enhanced-de.webm'
    };
    const filename = videoMap[language] || 'trimmed_enhanced.webm';
    return `https://direct-studio-public.s3.us-east-1.amazonaws.com/demo/05102025/${filename}`;
  };

  const handleMove = (clientX: number) => {
    if (!containerRef.current) return;
    
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const percentage = (x / rect.width) * 100;
    setSliderPosition(Math.min(100, Math.max(0, percentage)));
    
    // Mark as interacted when user moves slider
    if (!hasInteracted) {
      setHasInteracted(true);
    }
    
    // Auto-enable sound when slider is moved
    if (isMuted) {
      setIsMuted(false);
    }
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!isDragging) return;
    handleMove(e.clientX);
  };

  const handleTouchMove = (e: TouchEvent) => {
    if (!isDragging) return;
    handleMove(e.touches[0].clientX);
  };

  const handleEnd = () => {
    setIsDragging(false);
  };

  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleEnd);
      document.addEventListener('touchmove', handleTouchMove);
      document.addEventListener('touchend', handleEnd);
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleEnd);
        document.removeEventListener('touchmove', handleTouchMove);
        document.removeEventListener('touchend', handleEnd);
      };
    }
  }, [isDragging]);

  // Control audio based on slider position and mute state
  useEffect(() => {
    if (leftVideoRef.current && rightVideoRef.current) {
      if (isMuted) {
        // Both muted when sound is off
        leftVideoRef.current.muted = true;
        rightVideoRef.current.muted = true;
      } else {
        // If slider is more on the left (showing more raw), play enhanced audio
        // If slider is more on the right (showing more enhanced), play raw audio
        if (sliderPosition < 50) {
          leftVideoRef.current.muted = true;
          rightVideoRef.current.muted = false;
        } else {
          leftVideoRef.current.muted = false;
          rightVideoRef.current.muted = true;
        }
      }
    }
  }, [sliderPosition, isMuted]);

  // Initial setup - start videos at 10 seconds when first loaded
  useEffect(() => {
    const setupVideos = async () => {
      if (!leftVideoRef.current || !rightVideoRef.current) return;
      
      const leftVideo = leftVideoRef.current;
      const rightVideo = rightVideoRef.current;
      
      // Show loading initially
      setIsLoadingVideo(true);
      
      // Function to wait for video to be ready
      const waitForVideo = (video: HTMLVideoElement) => {
        return new Promise<void>((resolve) => {
          if (video.readyState >= 3) { // HAVE_FUTURE_DATA or HAVE_ENOUGH_DATA
            resolve();
          } else {
            const onCanPlay = () => {
              video.removeEventListener('canplaythrough', onCanPlay);
              resolve();
            };
            video.addEventListener('canplaythrough', onCanPlay);
          }
        });
      };
      
      try {
        // Add a timeout to prevent infinite loading
        const timeoutPromise = new Promise<never>((_, reject) => 
          setTimeout(() => reject(new Error('Video loading timeout')), 5000)
        );
        
        // Wait for both videos to be ready or timeout
        await Promise.race([
          Promise.all([
            waitForVideo(leftVideo),
            waitForVideo(rightVideo)
          ]),
          timeoutPromise
        ]);
        
        
        // Hide loading after a brief delay to ensure smooth transition
        setTimeout(() => {
          setIsLoadingVideo(false);
          
          // Auto-slide demo after videos load
          if (!hasInteracted) {
            setTimeout(() => {
              // Animate slider from 80% to 20% to show both sides
              let position = 80;
              const interval = setInterval(() => {
                position -= 2;
                if (position <= 20) {
                  clearInterval(interval);
                  // Slide back to center
                  setTimeout(() => {
                    let returnPos = 20;
                    const returnInterval = setInterval(() => {
                      returnPos += 3;
                      if (returnPos >= 50) {
                        setSliderPosition(50);
                        clearInterval(returnInterval);
                      } else {
                        setSliderPosition(returnPos);
                      }
                    }, 20);
                  }, 500);
                } else {
                  setSliderPosition(position);
                }
              }, 20);
            }, 1000); // Start demo 1 second after loading
          }
        }, 200);
      } catch (error) {
        console.error('Error loading videos:', error);
        // Hide loading on error or timeout
        setIsLoadingVideo(false);
        // Still try to set the time
        if (leftVideoRef.current && rightVideoRef.current) {
        }
      }
    };
    
    setupVideos();
  }, []);

  // Sync video playback
  useEffect(() => {
    if (leftVideoRef.current && rightVideoRef.current) {
      if (isPlaying) {
        playPromisesRef.current.left = leftVideoRef.current.play().catch((error) => {
          if (error.name !== 'AbortError') {
            console.error('Left video play error:', error);
          }
        });
        playPromisesRef.current.right = rightVideoRef.current.play().catch((error) => {
          if (error.name !== 'AbortError') {
            console.error('Right video play error:', error);
          }
        });
      } else {
        leftVideoRef.current.pause();
        rightVideoRef.current.pause();
        // Clear play promises when pausing
        playPromisesRef.current = {};
      }
    }
  }, [isPlaying]);

  const togglePlayPause = () => {
    if (leftVideoRef.current && rightVideoRef.current) {
      const newPlayState = !isPlaying;
      setIsPlaying(newPlayState);
      
      if (newPlayState) {
        // Play both videos
        Promise.all([
          leftVideoRef.current.play().catch((e) => {
            if (e.name !== 'AbortError') console.error('Play error:', e);
          }),
          rightVideoRef.current.play().catch((e) => {
            if (e.name !== 'AbortError') console.error('Play error:', e);
          })
        ]);
      } else {
        // Pause both videos
        leftVideoRef.current.pause();
        rightVideoRef.current.pause();
      }
    }
  };

  const toggleSound = () => {
    setIsMuted(!isMuted);
  };

  const handleRestart = () => {
    if (leftVideoRef.current && rightVideoRef.current) {
      setIsPlaying(true);
      
      // Ensure both videos start playing
      setTimeout(() => {
        Promise.all([
          leftVideoRef.current!.play().catch((e) => {
            if (e.name !== 'AbortError') console.error('Restart play error:', e);
          }),
          rightVideoRef.current!.play().catch((e) => {
            if (e.name !== 'AbortError') console.error('Restart play error:', e);
          })
        ]);
      }, 50);
    }
  };

  const handleFullscreen = () => {
    if (containerRef.current) {
      if (!document.fullscreenElement) {
        containerRef.current.requestFullscreen().catch(err => {
          console.error(`Error attempting to enable fullscreen: ${err.message}`);
        });
      } else {
        document.exitFullscreen();
      }
    }
  };

  // Update current time
  useEffect(() => {
    const video = leftVideoRef.current;
    if (!video) return;

    const handleTimeUpdate = () => {
      setCurrentTime(video.currentTime);
    };

    const handleLoadedMetadata = () => {
      setDuration(video.duration);
    };

    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('loadedmetadata', handleLoadedMetadata);

    return () => {
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('loadedmetadata', handleLoadedMetadata);
    };
  }, []);

  // Sync videos when language changes
  useEffect(() => {
    if (!leftVideoRef.current || !rightVideoRef.current) return;
    
    // Skip on first mount
    const isFirstMount = selectedLanguage === 'English';
    if (isFirstMount) return;
    
    const leftVideo = leftVideoRef.current;
    const rightVideo = rightVideoRef.current;
    
    // Store current time and play state before switching
    const currentTime = leftVideo.currentTime || 10;
    const wasPlaying = !leftVideo.paused;
    
    // Show loading when language changes
    setIsLoadingVideo(true);
    
    // Pause both videos first to prevent conflicts
    const pausePromises = [];
    if (!leftVideo.paused) {
      pausePromises.push(new Promise<void>((resolve) => {
        leftVideo.pause();
        setTimeout(resolve, 50); // Small delay to ensure pause completes
      }));
    }
    if (!rightVideo.paused) {
      pausePromises.push(new Promise<void>((resolve) => {
        rightVideo.pause();
        setTimeout(resolve, 50);
      }));
    }
    
    // Wait for pause to complete, then handle video load
    Promise.all(pausePromises).then(() => {
      // Set the current time for both videos immediately
      leftVideo.currentTime = currentTime;
      rightVideo.currentTime = currentTime;
      
      // Function to resume playback
      const resumePlayback = () => {
        if (wasPlaying) {
          // Use setTimeout to ensure videos are ready
          setTimeout(() => {
            // Try to play both videos
            const playLeft = leftVideo.play().catch((error) => {
              console.log('Left video play error (expected during transition):', error.message);
            });
            const playRight = rightVideo.play().catch((error) => {
              console.log('Right video play error (expected during transition):', error.message);
            });
            
            Promise.all([playLeft, playRight]).then(() => {
              // Hide loading indicator after successful play
              setIsLoadingVideo(false);
              // Update the isPlaying state to ensure UI consistency
              setIsPlaying(true);
            });
          }, 150);
        } else {
          // Hide loading if not playing
          setIsLoadingVideo(false);
        }
      };
      
      // For the left video (raw), it doesn't change source, so we can resume immediately
      // For the right video (enhanced), wait for it to load the new source
      const handleRightVideoReady = () => {
        rightVideo.currentTime = currentTime;
        resumePlayback();
        // Remove the event listener after handling
        rightVideo.removeEventListener('loadeddata', handleRightVideoReady);
      };
      
      // Check if right video is already ready
      if (rightVideo.readyState >= 2) {
        resumePlayback();
      } else {
        rightVideo.addEventListener('loadeddata', handleRightVideoReady);
      }
      
      // Fallback to hide loading after timeout
      const fallbackTimeout = setTimeout(() => {
        setIsLoadingVideo(false);
        if (wasPlaying) {
          leftVideo.play().catch(() => {});
          rightVideo.play().catch(() => {});
        }
      }, 2000);
      
      return () => {
        rightVideo.removeEventListener('loadeddata', handleRightVideoReady);
        clearTimeout(fallbackTimeout);
      };
    });
  }, [selectedLanguage]);

  // Format time helper
  const formatTime = (time: number) => {
    if (isNaN(time)) return '0:00';
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="relative">
      {/* Title and Instructions */}
      <div className="text-center mb-4">
        <h3 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">See the Difference</h3>
        <p className="text-sm md:text-base text-gray-600">
          <span className="inline-flex items-center gap-2">
            <MousePointer className="w-4 h-4" />
            Drag the slider to compare before and after
          </span>
        </p>
      </div>

      {/* Overlapping comparison view */}
      <div className="relative">
        {/* Main comparison container */}
        <div 
          ref={containerRef}
          className="relative bg-white rounded-2xl shadow-2xl overflow-hidden cursor-ew-resize touch-none"
          onMouseDown={() => setIsDragging(true)}
          onTouchStart={() => setIsDragging(true)}
        >
          {/* Video Container */}
          <div className="relative aspect-[16/9] bg-gray-50">
            {/* Base Layer - Raw Recording Video (Left side) */}
            <div className="absolute inset-0">
              <video
                ref={leftVideoRef}
                className="w-full h-full object-cover"
                src="https://direct-studio-public.s3.us-east-1.amazonaws.com/demo/05102025/trimmed_raw.webm"
                autoPlay
                loop
                muted={true}
                playsInline
              >
                Your browser does not support the video tag.
              </video>
              {/* Before Label - Larger and more prominent */}
              <div className="absolute top-4 left-4">
                <div className="bg-black/80 backdrop-blur-sm px-4 py-2 rounded-xl border border-white/20">
                  <span className="text-white text-xs uppercase tracking-wider font-semibold">Before</span>
                  <p className="text-white/90 text-sm font-medium">Raw Recording</p>
                </div>
              </div>
            </div>

            {/* Overlay Layer - Enhanced Direct Studio Video (Right side) */}
            <div 
              className="absolute inset-0"
              style={{ clipPath: `inset(0 0 0 ${sliderPosition}%)` }}
            >
              <video
                ref={rightVideoRef}
                className="w-full h-full object-cover"
                src={getEnhancedVideoUrl(selectedLanguage)}
                autoPlay
                loop
                muted={true}
                playsInline
              >
                Your browser does not support the video tag.
              </video>
              {/* Purple tint for enhanced look */}
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-pink-500/10 mix-blend-screen" />
              {/* After Label - Larger and more prominent */}
              <div className="absolute top-4 right-4">
                <div className="bg-gradient-to-r from-purple-600 to-pink-600 px-4 py-2 rounded-xl shadow-lg">
                  <span className="text-white text-xs uppercase tracking-wider font-semibold flex items-center">
                    <Sparkles className="w-3 h-3 mr-1" />
                    After
                  </span>
                  <p className="text-white text-sm font-medium">AI Enhanced</p>
                </div>
              </div>
            </div>

            {/* Slider Handle - Improved design */}
            <div 
              className="absolute top-0 bottom-0 w-1 bg-purple-600 shadow-2xl"
              style={{ left: `${sliderPosition}%`, transform: 'translateX(-50%)' }}
            >
              {/* Animated pulse to draw attention */}
              {!hasInteracted && (
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                  <div className="absolute w-16 h-16 bg-purple-500 rounded-full animate-ping opacity-20"></div>
                </div>
              )}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 bg-purple-600 rounded-full shadow-2xl flex items-center justify-center border-3 border-white hover:scale-110 transition-transform">
                <svg 
                  className="w-6 h-6 text-white" 
                  fill="none" 
                  viewBox="0 0 24 24" 
                  stroke="currentColor"
                >
                  <path 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                    strokeWidth={2} 
                    d="M8 9l4-4 4 4m0 6l-4 4-4-4" 
                  />
                </svg>
              </div>
              {/* Slider line labels */}
              <div className="absolute -top-8 left-1/2 -translate-x-1/2 pointer-events-none">
                <div className="bg-purple-600 text-white text-xs px-2 py-1 rounded-full whitespace-nowrap">
                  {Math.round(sliderPosition)}% | {Math.round(100 - sliderPosition)}%
                </div>
              </div>
            </div>

            {/* Loading Overlay */}
            {isLoadingVideo && (
              <div className="absolute inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-10">
                <div className="bg-white/90 rounded-xl px-6 py-4 flex items-center space-x-3">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-purple-600"></div>
                  <span className="text-gray-800 font-medium">Loading video...</span>
                </div>
              </div>
            )}
          </div>

          {/* Video Controls Bar */}
          <div className="absolute bottom-2 md:bottom-4 left-2 md:left-4 right-2 md:right-4 flex items-center justify-center">
            {/* Center controls */}
            <div className="bg-black/80 backdrop-blur-md rounded-full px-3 md:px-4 py-1.5 md:py-2 flex items-center gap-2 md:gap-4">
              <button 
                onClick={togglePlayPause}
                className="text-white/90 hover:text-white transition-colors p-1 md:p-1.5 hover:bg-white/10 rounded-full"
              >
                {isPlaying ? <Pause className="w-3 h-3 md:w-4 md:h-4" /> : <Play className="w-3 h-3 md:w-4 md:h-4" />}
              </button>
              <button 
                onClick={toggleSound}
                className="text-white/90 hover:text-white transition-colors p-1 md:p-1.5 hover:bg-white/10 rounded-full"
              >
                {isMuted ? <VolumeX className="w-3 h-3 md:w-4 md:h-4" /> : <Volume2 className="w-3 h-3 md:w-4 md:h-4" />}
              </button>
              <button 
                onClick={handleRestart}
                className="text-white/90 hover:text-white transition-colors p-1 md:p-1.5 hover:bg-white/10 rounded-full"
              >
                <RotateCcw className="w-3 h-3 md:w-4 md:h-4" />
              </button>
              <button 
                onClick={handleFullscreen}
                className="text-white/90 hover:text-white transition-colors p-1 md:p-1.5 hover:bg-white/10 rounded-full"
              >
                <Maximize2 className="w-3 h-3 md:w-4 md:h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function HomePage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [selectedLanguage, setSelectedLanguage] = useState('English');
  const [pendingLanguage, setPendingLanguage] = useState('English');
  const languageDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [showCalendly, setShowCalendly] = useState(false);
  const [pricing, setPricing] = useState({
    currency: 'USD',
    amount: 2,
    displayAmount: '$2.00',
    countryCode: 'US'
  });
  
  useEffect(() => {
    // Fetch geolocation-based pricing
    fetch('/api/pricing/export')
      .then(res => res.json())
      .then(data => setPricing(data))
      .catch(err => console.error('Failed to fetch pricing:', err));
  }, []);

  // Handle debounced language change
  const handleLanguageChange = (language: string) => {
    setPendingLanguage(language);
    
    // Clear existing timeout
    if (languageDebounceRef.current) {
      clearTimeout(languageDebounceRef.current);
    }
    
    // Set new timeout for debounced language change
    languageDebounceRef.current = setTimeout(() => {
      setSelectedLanguage(language);
    }, 300); // 300ms debounce delay
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (languageDebounceRef.current) {
        clearTimeout(languageDebounceRef.current);
      }
    };
  }, []);
  
  const faqs = [
    {
      question: "How is Direct Studio different from other screen recording apps?",
      answer: "Direct Studio automatically adds professional animations, smooth cursor movements, and intelligent zoom effects that would take hours to create manually in traditional video editors."
    },
    {
      question: "Does Direct Studio work on both Mac and Windows?",
      answer: "Yes! Direct Studio is available as native desktop apps for both Mac and Windows for full features and enhanced performance. We also offer a Chrome extension for quick browser tab recording with limited features (no face camera, animated cursor, or system audio)."
    },
    {
      question: "How much does it cost to remove the watermark?",
      answer: `You can remove the watermark with a simple one-time payment of ~${pricing.displayAmount} when you export your project. This gives you unlimited watermark-free exports for that specific project. Start free, edit with all features, and only pay when you're ready to export without a watermark.`
    },
    {
      question: "Is Direct Studio privacy-focused?",
      answer: "Yes! All video processing happens in your browser. Your recordings never leave your device unless you explicitly choose to upload them."
    },
    {
      question: "What features will be added in the future?",
      answer: "We're working on team collaboration features, advanced AI editing tools, and more export formats. Check our roadmap for updates."
    },
    {
      question: "Where can I manage my subscription?",
      answer: "You can manage your subscription, billing, and account settings from your dashboard after signing in."
    },
    {
      question: "Is Direct Studio really open source?",
      answer: "Yes! Direct Studio is open source. You can view, audit, and modify the code. The source code is available on GitHub for transparency and security."
    },
    {
      question: "Can I self-host Direct Studio?",
      answer: "Absolutely! You can self-host Direct Studio for free for personal use or internal company use. Check our self-hosting guide for complete setup instructions."
    }
  ];
  
  return (
    <div className="min-h-screen bg-white text-gray-900 overflow-x-hidden">
      {/* Navigation */}
      <nav className="fixed top-0 z-50 w-full px-4 md:px-8 py-4 md:py-6 bg-white/80 backdrop-blur-xl border-b border-gray-200">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center space-x-2">
            <Image src="/FilmCutLogo.png" alt="Direct Studio Logo" width={32} height={32} className="w-6 h-6 md:w-8 md:h-8" />
            <span className="text-lg md:text-xl font-semibold text-gray-900">Direct Studio</span>
          </Link>
          
          <div className="flex items-center space-x-4 md:space-x-8">
            <Link href="#features" className="text-gray-600 hover:text-gray-900 transition text-sm md:text-base">Product</Link>
            <Link href="#pricing" className="text-gray-600 hover:text-gray-900 transition text-sm md:text-base">Pricing</Link>
            <Link href="/login" className="text-gray-600 hover:text-gray-900 transition text-sm md:text-base">Sign In</Link>
            
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen bg-white overflow-hidden pt-20 md:pt-24">
        {/* Gradient background - subtle purple/pink gradient like reference */}
        <div className="absolute top-0 right-0 w-1/2 h-full">
          <div className="absolute inset-0 bg-gradient-to-l from-purple-100/50 via-pink-100/30 to-transparent" />
          <div className="absolute top-0 right-0 w-96 h-96 bg-purple-200/30 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-pink-200/30 rounded-full blur-3xl" />
        </div>
        
        <div className="relative w-full max-w-7xl mx-auto px-4 md:px-8">
          {/* Text content - left aligned */}
          <div className="py-12 text-left">
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="space-y-6"
            >
              <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold leading-tight">
                <span className="text-gray-900">Stunning Product videos</span>
                <br />
                <span className="text-gray-500">in minutes with AI</span>
              </h1>
              
              <p className="text-lg md:text-xl text-gray-600 max-w-2xl">
                Transform raw screen recordings into stunning videos & documentation.
              </p>
              
              <div className="flex flex-col sm:flex-row items-start gap-3 pt-4">
                <Link href="/login">
                  <Button
                    size="lg"
                    className="bg-purple-600 hover:bg-purple-700 text-white font-medium px-6 py-2.5 rounded-full text-sm"
                  >
                    Start Recording Now
                  </Button>
                </Link>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => setShowCalendly(true)}
                  className="border-2 border-purple-200 text-purple-600 hover:bg-purple-50 font-medium px-6 py-2.5 rounded-full text-sm"
                >
                  Book a Demo
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => document.getElementById('open-source')?.scrollIntoView({ behavior: 'smooth' })}
                  className="border-2 border-gray-200 text-gray-700 hover:bg-gray-50 font-medium px-6 py-2.5 rounded-full text-sm flex items-center gap-2"
                >
                  <Github className="w-4 h-4" />
                  Open Source
                </Button>
              </div>

              {/* Platform Availability - Clean */}
              <div className="pt-6">
                <p className="text-sm text-gray-600 mb-3 font-medium">Available on:</p>
                <div className="flex items-center gap-6 flex-wrap">
                  {/* Mac */}
                  <Link href="/login" className="flex items-center gap-2 cursor-pointer hover:opacity-70 transition-opacity">
                    <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
                    </svg>
                    <span className="text-base font-semibold text-gray-900">Mac</span>
                  </Link>

                  {/* Windows */}
                  <Link href="/login" className="flex items-center gap-2 cursor-pointer hover:opacity-70 transition-opacity">
                    <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M0 3.449L9.75 2.1v9.451H0m10.949-9.602L24 0v11.4H10.949M0 12.6h9.75v9.451L0 20.699M10.949 12.6H24V24l-12.9-1.801"/>
                    </svg>
                    <span className="text-base font-semibold text-gray-900">Windows</span>
                  </Link>

                  {/* Chrome */}
                  <Link href="/login" className="flex items-center gap-2 cursor-pointer hover:opacity-70 transition-opacity">
                    <svg className="w-6 h-6 text-orange-600" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 0C8.21 0 4.831 1.757 2.632 4.501l3.953 6.848A5.454 5.454 0 0 1 12 6.545h10.691A12 12 0 0 0 12 0zM1.931 5.47A11.943 11.943 0 0 0 0 12c0 6.012 4.42 10.991 10.189 11.864l3.953-6.847a5.45 5.45 0 0 1-6.865-2.29zm13.342 2.166a5.446 5.446 0 0 1 1.45 5.109l.002.015h7.975c.093-.672.141-1.356.141-2.052 0-2.148-.565-4.165-1.554-5.912zm-2.652 13.854A11.95 11.95 0 0 0 24 12v-.09h-7.975c.016.075.028.15.04.225a5.456 5.456 0 0 1-4.578 6.304z"/>
                    </svg>
                    <span className="text-base font-semibold text-gray-900">Chrome</span>
                    <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full font-medium">Extension</span>
                  </Link>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Video Comparison - standard width */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="pb-8"
          >
            <VideoComparison selectedLanguage={selectedLanguage} />
          </motion.div>
          
          {/* Language selector - below video */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="flex justify-center pb-20"
          >
            <div className="inline-flex items-center gap-2 bg-gray-50 p-1.5 rounded-full">
              {[
                { flag: '🇬🇧', name: 'English' },
                { flag: '🇪🇸', name: 'Spanish' },
                { flag: '🇫🇷', name: 'French' },
                { flag: '🇩🇪', name: 'German' }
              ].map((lang) => (
                <button
                  key={lang.name}
                  onClick={() => handleLanguageChange(lang.name)}
                  className={`
                    flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-all
                    ${pendingLanguage === lang.name 
                      ? 'bg-purple-600 text-white shadow-sm' 
                      : 'text-gray-600 hover:text-gray-900'
                    }
                  `}
                >
                  <span className="text-base">{lang.flag}</span>
                  <span>{lang.name}</span>
                </button>
              ))}
              <button
                className="px-3 py-1.5 rounded-full text-sm text-gray-500 hover:text-gray-700 transition-colors"
              >
                +48 More
              </button>
            </div>
          </motion.div>
        </div>
      </section>


      {/* Trust Badges */}
      <section className="px-4 md:px-8 py-12 md:py-20">
        <div className="max-w-6xl mx-auto text-center">
          <p className="text-gray-600 mb-6 md:mb-8 text-sm md:text-base">Trusted by teams at leading companies</p>
          <div className="flex flex-wrap items-center justify-center gap-4 md:gap-8">
            {['InteleHealth', 'Live Gracious', 'Logy.AI', 'FaceIntel', 'KLVIN Technologies'].map((company) => (
              <div key={company} className="text-sm md:text-2xl font-semibold text-gray-400">{company}</div>
            ))}
          </div>
        </div>
      </section>

      {/* Made with Direct Studio */}
      {/* <section className="px-8 py-20 bg-gradient-to-b from-white to-gray-50">
        <div className="max-w-6xl mx-auto">
          <motion.div 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-5xl font-bold mb-4">See it in action</h2>
            <p className="text-xl text-gray-600">
              Real examples from teams using Direct Studio<br />
              to create compelling content every day.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-white shadow-lg rounded-2xl overflow-hidden border border-gray-200 hover:shadow-xl transition-shadow"
            >
              <div className="aspect-video bg-gradient-to-br from-purple-100 to-pink-100 relative overflow-hidden">
                <div className="absolute inset-0 flex items-center justify-center">
                  <Play className="w-12 h-12 text-white bg-black/50 rounded-full p-3" />
                </div>
                <div className="absolute top-2 left-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-full text-xs font-semibold text-gray-700">
                  Product Demo
                </div>
              </div>
              <div className="p-4">
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                    <span className="text-white text-xs font-bold">N</span>
                  </div>
                  <div>
                    <p className="font-semibold text-sm text-gray-900">Notion</p>
                    <p className="text-xs text-gray-600">Database Tutorial</p>
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="bg-white shadow-lg rounded-2xl overflow-hidden border border-gray-200 hover:shadow-xl transition-shadow"
            >
              <div className="aspect-video bg-gradient-to-br from-blue-100 to-indigo-100 relative overflow-hidden">
                <div className="absolute inset-0 flex items-center justify-center">
                  <Play className="w-12 h-12 text-white bg-black/50 rounded-full p-3" />
                </div>
                <div className="absolute top-2 left-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-full text-xs font-semibold text-gray-700">
                  Feature Update
                </div>
              </div>
              <div className="p-4">
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-lg flex items-center justify-center">
                    <span className="text-white text-xs font-bold">P</span>
                  </div>
                  <div>
                    <p className="font-semibold text-sm text-gray-900">Pitch</p>
                    <p className="text-xs text-gray-600">New Features</p>
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="bg-white shadow-lg rounded-2xl overflow-hidden border border-gray-200 hover:shadow-xl transition-shadow"
            >
              <div className="aspect-video bg-gradient-to-br from-green-100 to-teal-100 relative overflow-hidden">
                <div className="absolute inset-0 flex items-center justify-center">
                  <Play className="w-12 h-12 text-white bg-black/50 rounded-full p-3" />
                </div>
                <div className="absolute top-2 left-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-full text-xs font-semibold text-gray-700">
                  Tutorial
                </div>
              </div>
              <div className="p-4">
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-teal-500 rounded-lg flex items-center justify-center">
                    <span className="text-white text-xs font-bold">F</span>
                  </div>
                  <div>
                    <p className="font-semibold text-sm text-gray-900">Framer</p>
                    <p className="text-xs text-gray-600">Animation Guide</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section> */}

      {/* Main Features Section */}
      <section id="features" className="px-4 md:px-8 py-12 md:py-20">
        <div className="max-w-6xl mx-auto">
          <motion.div 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mb-8 md:mb-16"
          >
            <h2 className="text-3xl md:text-5xl font-bold mb-4 text-gray-900">
              Engaging screen recordings.
              <br />
              <span className="text-gray-600">Created in minutes.</span>
            </h2>
            <p className="text-base md:text-xl text-gray-600 max-w-3xl mx-auto">
              Direct Studio is an opinionated screen recorder that transforms raw recordings into polished, professional videos with intelligent automation.
            </p>
          </motion.div>


          {/* All Editor Features */}
          <FeaturesGrid />

        </div>
      </section>

      {/* Recording Features */}
      <section className="px-4 md:px-8 py-12 md:py-20 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-6xl mx-auto">
          <motion.div 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mb-8 md:mb-16"
          >
            <h2 className="text-3xl md:text-5xl font-bold mb-4 text-gray-900">Recording made effortless</h2>
            <p className="text-base md:text-xl text-gray-600 mb-6">
              Capture everything: screen, webcam, audio, and iOS devices.
            </p>

            {/* Platform badges */}
            <div className="flex justify-center">
              <div className="inline-flex items-center gap-3 bg-white px-6 py-3 rounded-full shadow-md border border-gray-200">
                <span className="text-sm text-gray-600 font-medium">Available on:</span>
                <Link href="/login" className="flex items-center gap-2 cursor-pointer hover:opacity-70 transition-opacity">
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
                  </svg>
                  <span className="text-sm font-semibold">Mac</span>
                </Link>
                <div className="w-px h-4 bg-gray-300"></div>
                <Link href="/login" className="flex items-center gap-2 cursor-pointer hover:opacity-70 transition-opacity">
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M0 3.449L9.75 2.1v9.451H0m10.949-9.602L24 0v11.4H10.949M0 12.6h9.75v9.451L0 20.699M10.949 12.6H24V24l-12.9-1.801"/>
                  </svg>
                  <span className="text-sm font-semibold">Windows</span>
                </Link>
                <div className="w-px h-4 bg-gray-300"></div>
                <Link href="/login" className="flex items-center gap-2 cursor-pointer hover:opacity-70 transition-opacity">
                  <svg className="w-5 h-5 text-orange-600" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 0C8.21 0 4.831 1.757 2.632 4.501l3.953 6.848A5.454 5.454 0 0 1 12 6.545h10.691A12 12 0 0 0 12 0zM1.931 5.47A11.943 11.943 0 0 0 0 12c0 6.012 4.42 10.991 10.189 11.864l3.953-6.847a5.45 5.45 0 0 1-6.865-2.29zm13.342 2.166a5.446 5.446 0 0 1 1.45 5.109l.002.015h7.975c.093-.672.141-1.356.141-2.052 0-2.148-.565-4.165-1.554-5.912zm-2.652 13.854A11.95 11.95 0 0 0 24 12v-.09h-7.975c.016.075.028.15.04.225a5.456 5.456 0 0 1-4.578 6.304z"/>
                  </svg>
                  <span className="text-sm font-semibold">Chrome</span>
                </Link>
              </div>
            </div>
          </motion.div>

          {/* Recording Interface Bar - Hidden on mobile */}
          <div className="hidden md:block mb-16 max-w-6xl mx-auto">
            <div className="relative">
              {/* Subtle background glow */}
              <div className="absolute inset-0 bg-gradient-to-br from-blue-600/10 via-purple-600/10 to-pink-600/10 rounded-2xl blur-2xl" />
              
              {/* Recording Control Bar */}
              <div className="relative rounded-2xl overflow-hidden bg-black/90 backdrop-blur-xl border border-white/10 shadow-2xl">
                <div className="px-6 py-5">
                  <div className="flex items-center justify-between">
                    {/* Start Recording Button */}
                    <button className="flex items-center space-x-3 hover:bg-white/5 rounded-lg px-4 py-2 transition-all">
                      <div className="w-8 h-8 bg-white/10 rounded-full flex items-center justify-center">
                        <div className="w-3 h-3 bg-white rounded-full" />
                      </div>
                      <span className="text-white text-sm font-medium">Start Recording</span>
                    </button>
                    
                    {/* Divider */}
                    <div className="h-8 w-px bg-white/20" />
                    
                    {/* System Audio */}
                    <div className="flex items-center space-x-3 px-4">
                      <Volume2 className="w-5 h-5 text-green-400" />
                      <span className="text-green-400 text-sm">System audio is on</span>
                    </div>
                    
                    {/* Divider */}
                    <div className="h-8 w-px bg-white/20" />
                    
                    {/* Mic Audio */}
                    <div className="flex items-center space-x-3 px-4">
                      <Mic className="w-5 h-5 text-white/40" />
                      <div className="flex flex-col">
                        <span className="text-white/70 text-sm">Mic audio</span>
                        <span className="text-white/40 text-xs">is off</span>
                      </div>
                    </div>
                    
                    {/* Divider */}
                    <div className="h-8 w-px bg-white/20" />
                    
                    {/* Camera */}
                    <div className="flex items-center space-x-3 px-4">
                      <Camera className="w-5 h-5 text-white/40" />
                      <div className="flex flex-col">
                        <span className="text-white/70 text-sm">Will not</span>
                        <span className="text-white/40 text-xs">record camera</span>
                      </div>
                    </div>
                    
                    {/* Divider */}
                    <div className="h-8 w-px bg-white/20" />
                    
                    {/* Display Selection */}
                    <div className="flex items-center space-x-3 px-4">
                      <Monitor className="w-5 h-5 text-white" />
                      <span className="text-white text-sm">Built-in Retina Display</span>
                    </div>
                    
                    {/* Divider */}
                    <div className="h-8 w-px bg-white/20" />
                    
                    {/* Action Icons */}
                    <div className="flex items-center space-x-1 px-2">
                      <button className="p-2 text-white/60 hover:text-white hover:bg-white/10 rounded-lg transition-all">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                        </svg>
                      </button>
                      <button className="p-2 text-white/60 hover:text-white hover:bg-white/10 rounded-lg transition-all">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                      <button className="p-2 text-white/60 hover:text-white hover:bg-white/10 rounded-lg transition-all">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl md:rounded-3xl p-6 md:p-12 mb-8 md:mb-16 border border-blue-200">
            <h3 className="text-2xl md:text-3xl font-bold mb-4 md:mb-8 text-gray-900">Complete audio-visual capture</h3>
            <p className="text-sm md:text-base text-gray-600 mb-6 md:mb-12">
              Everything you need for courses, tutorials, demos, and team updates in one recording.
            </p>
            
            <div className="grid md:grid-cols-2 gap-8">
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 shadow-md"
              >
                <Camera className="w-10 h-10 text-purple-500 mb-4" />
                <h4 className="text-xl font-semibold mb-3">Record and adjust your webcam</h4>
                <p className="text-gray-600">
                  Your selfie overlays the video and slightly zooms out to avoid covering your mouse cursor.
                </p>
              </motion.div>

              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 }}
                className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 shadow-md"
              >
                <Volume2 className="w-10 h-10 text-pink-500 mb-4" />
                <h4 className="text-xl font-semibold mb-3">Enhance audio quality</h4>
                <p className="text-gray-600">
                  Voice volume is normalized, and background noise is removed automatically.
                </p>
              </motion.div>

              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 }}
                className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 shadow-md"
              >
                <Subtitles className="w-10 h-10 text-purple-500 mb-4" />
                <h4 className="text-xl font-semibold mb-3">Generate transcript</h4>
                <p className="text-gray-600">
                  Generate a transcript of your video and add it as subtitles. All of this happens on your machine.
                </p>
              </motion.div>

              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.3 }}
                className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 shadow-md"
              >
                <Mic className="w-10 h-10 text-pink-500 mb-4" />
                <h4 className="text-xl font-semibold mb-3">Record system audio</h4>
                <p className="text-gray-600">
                  Record system audio from all your apps or just selected ones. Creating audio tutorials just got easier.
                </p>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* AI-Powered Features */}
      <section className="px-8 py-20 bg-gradient-to-b from-white to-gray-50">
        <div className="max-w-6xl mx-auto">
          <motion.div 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-5xl font-bold mb-4 text-gray-900">AI that enhances your workflow</h2>
            <p className="text-xl text-gray-600">
              Intelligent features that transform recordings into polished content automatically.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-8 mb-16">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-8 border border-purple-200"
            >
              <Sparkles className="w-10 h-10 text-purple-500 mb-4" />
              <h3 className="text-xl font-semibold mb-3">Content Intelligence</h3>
              <p className="text-gray-600">
                AI analyzes your recording to generate summaries, chapters, and documentation. Extract actionable insights and key moments automatically.
              </p>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-8 border border-blue-200"
            >
              <Subtitles className="w-10 h-10 text-blue-500 mb-4" />
              <h3 className="text-xl font-semibold mb-3">Transcription & Translation</h3>
              <p className="text-gray-600">
                Generate accurate transcripts in seconds. Translate to 50+ languages. Add animated captions that sync perfectly with speech.
              </p>
            </motion.div>
          </div>

          {/* Document Export Section */}
          <div className="bg-gradient-to-r from-indigo-100 to-purple-100 rounded-3xl p-12 mb-16 border border-indigo-200">
            <h3 className="text-3xl font-bold mb-8 text-gray-900">Convert Videos to Documents</h3>
            <p className="text-gray-600 mb-12">
              Transform your video content into professional documents, presentations, and educational materials with one click.
            </p>
            
            {/* Visual Export Formats */}
            <div className="mb-12">
              <div className="flex flex-wrap justify-center gap-4">
                <div className="bg-white/90 backdrop-blur-sm rounded-lg p-4 shadow-md flex items-center space-x-3">
                  <Video className="w-8 h-8 text-indigo-500" />
                  <ArrowRight className="w-4 h-4 text-gray-400" />
                  <FileVideo className="w-8 h-8 text-purple-500" />
                  <span className="text-sm font-medium">MP4</span>
                </div>
                <div className="bg-white/90 backdrop-blur-sm rounded-lg p-4 shadow-md flex items-center space-x-3">
                  <Video className="w-8 h-8 text-indigo-500" />
                  <ArrowRight className="w-4 h-4 text-gray-400" />
                  <div className="w-8 h-8 bg-red-500 rounded flex items-center justify-center text-white text-xs font-bold">PDF</div>
                </div>
                <div className="bg-white/90 backdrop-blur-sm rounded-lg p-4 shadow-md flex items-center space-x-3">
                  <Video className="w-8 h-8 text-indigo-500" />
                  <ArrowRight className="w-4 h-4 text-gray-400" />
                  <div className="w-8 h-8 bg-blue-500 rounded flex items-center justify-center text-white text-xs font-bold">DOC</div>
                </div>
                <div className="bg-white/90 backdrop-blur-sm rounded-lg p-4 shadow-md flex items-center space-x-3">
                  <Video className="w-8 h-8 text-indigo-500" />
                  <ArrowRight className="w-4 h-4 text-gray-400" />
                  <Layers className="w-8 h-8 text-orange-500" />
                  <span className="text-sm font-medium">Slides</span>
                </div>
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="bg-white/90 backdrop-blur-sm rounded-xl p-6 shadow-md"
              >
                <FileVideo className="w-10 h-10 text-indigo-500 mb-4" />
                <h4 className="text-lg font-semibold mb-2">Video to PDF/DOCX</h4>
                <p className="text-gray-600 text-sm">
                  Export your video content as PDF documents or Word files with embedded screenshots and transcripts.
                </p>
              </motion.div>

              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 }}
                className="bg-white/90 backdrop-blur-sm rounded-xl p-6 shadow-md"
              >
                <Layers className="w-10 h-10 text-purple-500 mb-4" />
                <h4 className="text-lg font-semibold mb-2">Smart Slide Generation</h4>
                <p className="text-gray-600 text-sm">
                  Automatically generate presentation slides from your video with intelligent scene detection and captions.
                </p>
              </motion.div>

              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 }}
                className="bg-white/90 backdrop-blur-sm rounded-xl p-6 shadow-md"
              >
                <Link2 className="w-10 h-10 text-pink-500 mb-4" />
                <h4 className="text-lg font-semibold mb-2">Shareable Presentations</h4>
                <p className="text-gray-600 text-sm">
                  Create and share interactive presentations with embedded videos, annotations, and transcripts.
                </p>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Open Source Section */}
      <section id="open-source" className="px-4 md:px-8 py-16 md:py-24 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mb-12 md:mb-16"
          >
            <h2 className="text-3xl md:text-5xl font-bold mb-4 text-gray-900">
              Open Source & Transparent
            </h2>
            <p className="text-lg md:text-xl text-gray-600 max-w-3xl mx-auto">
              Unlike proprietary screen recorders, Direct Studio is fully open source.
              <span className="block mt-2 font-semibold text-purple-600">Transparency • Security • No Vendor Lock-In</span>
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            {/* Transparency */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="bg-white p-6 rounded-2xl border-2 border-purple-100 hover:border-purple-300 transition-all hover:shadow-lg"
            >
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mb-4">
                <Eye className="w-6 h-6 text-purple-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">Auditable Code</h3>
              <p className="text-sm text-gray-600">
                Security teams can review every line. Know exactly what runs on your system.
              </p>
            </motion.div>

            {/* Self-Hostable */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="bg-white p-6 rounded-2xl border-2 border-purple-100 hover:border-purple-300 transition-all hover:shadow-lg"
            >
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mb-4">
                <ServerCog className="w-6 h-6 text-purple-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">Self-Hostable</h3>
              <p className="text-sm text-gray-600">
                Deploy on your infrastructure anytime. Full control over your data and deployment.
              </p>
            </motion.div>

            {/* No Lock-In */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
              className="bg-white p-6 rounded-2xl border-2 border-purple-100 hover:border-purple-300 transition-all hover:shadow-lg"
            >
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mb-4">
                <Lock className="w-6 h-6 text-purple-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">No Lock-In</h3>
              <p className="text-sm text-gray-600">
                Own your data, control your destiny. Never worry about vendor dependencies.
              </p>
            </motion.div>

            {/* Community Driven */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.4 }}
              className="bg-white p-6 rounded-2xl border-2 border-purple-100 hover:border-purple-300 transition-all hover:shadow-lg"
            >
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mb-4">
                <Github className="w-6 h-6 text-purple-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">Trustworthy</h3>
              <p className="text-sm text-gray-600">
                See exactly what we build. Security through transparency, not obscurity.
              </p>
            </motion.div>
          </div>

          {/* CTA Row */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.5 }}
            className="flex justify-center"
          >
            <Link
              href="https://github.com/panchbhai1969/directstudio"
              target="_blank"
            >
              <Button
                size="lg"
                className="bg-gray-900 hover:bg-gray-800 text-white font-medium px-8 py-3 rounded-full flex items-center gap-2"
              >
                <Github className="w-5 h-5" />
                View on GitHub
              </Button>
            </Link>
          </motion.div>

          {/* License Info */}
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.6 }}
            className="mt-8 text-center"
          >
            <p className="text-sm text-gray-600">
              Free to use and self-host for your organization
            </p>
          </motion.div>
        </div>
      </section>

      <SecurityComplianceSection />

      {/* Export & Distribution */}
      <section className="px-8 py-20">
        <div className="max-w-6xl mx-auto">
          <motion.div 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-5xl font-bold mb-4 text-gray-900">Share everywhere, effortlessly</h2>
            <p className="text-xl text-gray-600">
              One-click export with optimized settings for any platform.<br />
              From 4K presentations to social media clips.
            </p>
          </motion.div>

          {/* Platform Icons */}
          <div className="mb-12">
            <p className="text-center text-gray-500 mb-6">Optimized exports for:</p>
            <div className="flex flex-wrap justify-center gap-6">
              <div className="bg-gray-100 rounded-xl p-4 hover:bg-gray-200 transition-colors">
                <div className="w-12 h-12 bg-red-600 rounded-lg flex items-center justify-center">
                  <Play className="w-6 h-6 text-white" />
                </div>
                <p className="text-xs mt-2 text-gray-600">YouTube</p>
              </div>
              <div className="bg-gray-100 rounded-xl p-4 hover:bg-gray-200 transition-colors">
                <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center">
                  <Share2 className="w-6 h-6 text-white" />
                </div>
                <p className="text-xs mt-2 text-gray-600">LinkedIn</p>
              </div>
              <div className="bg-gray-100 rounded-xl p-4 hover:bg-gray-200 transition-colors">
                <div className="w-12 h-12 bg-black rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold">X</span>
                </div>
                <p className="text-xs mt-2 text-gray-600">Twitter/X</p>
              </div>
              <div className="bg-gray-100 rounded-xl p-4 hover:bg-gray-200 transition-colors">
                <div className="w-12 h-12 bg-gradient-to-br from-purple-600 to-pink-600 rounded-lg flex items-center justify-center">
                  <Camera className="w-6 h-6 text-white" />
                </div>
                <p className="text-xs mt-2 text-gray-600">Instagram</p>
              </div>
              <div className="bg-gray-100 rounded-xl p-4 hover:bg-gray-200 transition-colors">
                <div className="w-12 h-12 bg-gray-800 rounded-lg flex items-center justify-center">
                  <Video className="w-6 h-6 text-white" />
                </div>
                <p className="text-xs mt-2 text-gray-600">TikTok</p>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="bg-white shadow-lg rounded-2xl p-8 border border-gray-200"
            >
              <FileVideo className="w-10 h-10 text-purple-500 mb-4" />
              <h3 className="text-xl font-semibold mb-3">Universal Export Options</h3>
              <p className="text-gray-600 mb-6">
                MP4, WebM, GIF for video. PDF, DOCX, and slides for documentation. Optimized presets for YouTube, LinkedIn, Twitter, and more.
              </p>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="bg-white shadow-lg rounded-2xl p-8 border border-gray-200"
            >
              <Link2 className="w-10 h-10 text-pink-500 mb-4" />
              <h3 className="text-xl font-semibold mb-3">Instant Sharing</h3>
              <p className="text-gray-600 mb-6">
                Generate shareable links, copy to clipboard, or publish directly to platforms. Your content, distributed in seconds.
              </p>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="bg-white shadow-lg rounded-2xl p-8 border border-gray-200"
            >
              <Monitor className="w-10 h-10 text-purple-500 mb-4" />
              <h3 className="text-xl font-semibold mb-3">Quality Control</h3>
              <p className="text-gray-600 mb-6">
                Up to 4K 60fps export. Automatic bitrate optimization. No quality loss, no watermarks.
              </p>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="bg-white shadow-lg rounded-2xl p-8 border border-gray-200"
            >
              <Share2 className="w-10 h-10 text-pink-500 mb-4" />
              <h3 className="text-xl font-semibold mb-3">Team Collaboration</h3>
              <p className="text-gray-600 mb-6">
                Share projects and presets with your team. Collaborate on edits and maintain consistent output.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Feature Section */}

      {/* Additional Capabilities */}
      <section className="px-8 py-20 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-6xl mx-auto">
          <motion.div 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-5xl font-bold mb-4 text-gray-900">Built for professionals</h2>
            <p className="text-xl text-gray-600">
              Advanced capabilities that set Direct Studio apart.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-white shadow-md rounded-xl p-6 border border-gray-200"
            >
              <Zap className="w-8 h-8 text-purple-500 mb-3" />
              <h4 className="font-semibold mb-2">Motion & Effects</h4>
              <p className="text-gray-600 text-sm">
                Cinematic motion blur, transitions, and visual effects applied automatically.
              </p>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="bg-white shadow-md rounded-xl p-6 border border-gray-200"
            >
              <Globe className="w-8 h-8 text-pink-500 mb-3" />
              <h4 className="font-semibold mb-2">Global Reach</h4>
              <p className="text-gray-600 text-sm">
                AI-powered translation and subtitle generation in 50+ languages.
              </p>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="bg-white shadow-md rounded-xl p-6 border border-gray-200"
            >
              <Shield className="w-8 h-8 text-purple-500 mb-3" />
              <h4 className="font-semibold mb-2">Privacy-First Architecture</h4>
              <p className="text-gray-600 text-sm">
                Browser-based processing means your content stays on your device.
              </p>
            </motion.div>

          </div>
        </div>
      </section>

      {/* Testimonials */}
      {/* <section id="testimonials" className="px-8 py-20">
        <div className="max-w-6xl mx-auto">
          <motion.div 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-5xl font-bold mb-4 text-gray-900">Meet Direct Studio users</h2>
            <p className="text-xl text-gray-600">
              Direct Studio empowers thousands of people to record beautiful videos and demos<br />
              of their products and services.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                name: "Brendan O'Leary",
                handle: "@olearycrew",
                content: "Direct Studio is the best tool I've picked up in YEARS. Works perfectly on both Mac and Windows!",
                avatar: "BO",
                color: "from-blue-500 to-purple-500"
              },
              {
                name: "Daniel Afolabi",
                handle: "@_mavenart",
                content: "Elevating my screen recording game with Direct Studio! The perfect way to share my screen magic with clients!",
                avatar: "DA",
                color: "from-green-500 to-teal-500"
              },
              {
                name: "Zulal • Designer",
                handle: "@zee7",
                content: "It's the recording tool that I use. It has easily become an essential part of my routine work.",
                avatar: "ZD",
                color: "from-pink-500 to-rose-500"
              },
              {
                name: "Zigpoll",
                handle: "@zigpoll",
                content: "Direct Studio is a focused and very well designed tool. Installed it last week and it has already saved so much time!",
                avatar: "ZP",
                color: "from-indigo-500 to-blue-500"
              },
              {
                name: "Jacky W",
                handle: "@jkhwongie",
                content: "One software I love is Direct Studio. Legitimately can't live without it.",
                avatar: "JW",
                color: "from-orange-500 to-red-500"
              },
              {
                name: "No I Diaz",
                handle: "@ded",
                content: "Just got my license key for Direct Studio! This screen recorder is truly a game changer for creating delightful demos!",
                avatar: "ND",
                color: "from-purple-500 to-indigo-500"
              }
            ].map((testimonial, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.05 }}
                className="bg-white shadow-md rounded-2xl p-6 border border-gray-200 hover:shadow-lg transition-shadow"
              >
                <div className="flex items-center space-x-3 mb-4">
                  <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${testimonial.color} flex items-center justify-center`}>
                    <span className="text-white font-semibold text-sm">{testimonial.avatar}</span>
                  </div>
                  <div>
                    <p className="font-semibold">{testimonial.name}</p>
                    <p className="text-sm text-gray-400">{testimonial.handle}</p>
                  </div>
                </div>
                <p className="text-gray-700 text-sm">{testimonial.content}</p>
                {/* Mini screenshot placeholder */}
                {/* <div className="mt-4 rounded-lg bg-gradient-to-br from-gray-100 to-gray-50 h-24 flex items-center justify-center">
                  <Play className="w-8 h-8 text-gray-300" />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section> */}

      {/* Pricing */}
      <section id="pricing" className="px-8 py-20 bg-gradient-to-b from-white to-gray-50">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-5xl font-bold mb-4 text-gray-900">Transparent project pricing</h2>
            <p className="text-xl text-gray-600">
              Start free forever, unlock watermark-free exports when you're ready.
            </p>
          </motion.div>


          <div className="grid md:grid-cols-2 gap-8 max-w-7xl mx-auto">
            {/* Free Tier */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-white shadow-xl rounded-3xl p-8 border-2 border-green-600 relative flex flex-col"
            >
              <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                <span className="bg-gradient-to-r from-green-600 to-emerald-600 text-white px-4 py-1 rounded-full text-sm font-semibold">
                  Best Value
                </span>
              </div>

              <div className="text-center mb-8">
                <h3 className="text-3xl font-bold mb-2 text-gray-900">Free</h3>
                <p className="text-gray-600">Try before you buy</p>
              </div>

              <div className="text-center mb-8">
                <div className="inline-flex items-baseline">
                  <span className="text-5xl font-bold text-gray-900">
                    $0
                  </span>
                  <span className="text-xl text-gray-600 ml-2">/project</span>
                </div>
              </div>

              <ul className="space-y-4 mb-10 flex-grow">
                <li className="flex items-start">
                  <Check className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">Unlimited exports</span>
                </li>
                <li className="flex items-start">
                  <Check className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">All editing features included</span>
                </li>
                <li className="flex items-start">
                  <Check className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">Export in Full Quality</span>
                </li>
                <li className="flex items-start">
                  <Check className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">Watermark on exports (removable anytime)</span>
                </li>
                <li className="flex items-start">
                  <Check className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">Get Sharable Links</span>
                </li>
                <li className="flex items-start">
                  <Check className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">Community support</span>
                </li>
              </ul>

              <Link href="/login" className="block mt-auto">
                <Button className="w-full bg-gray-100 hover:bg-gray-200 text-gray-900 py-3 text-lg font-medium border border-gray-300">
                  Start Free
                </Button>
              </Link>

            </motion.div>

            {/* Paid Tier */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="bg-white shadow-xl rounded-3xl p-8 border-2 border-indigo-600 relative flex flex-col hidden"
            >
              <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                <span className="bg-gradient-to-r from-indigo-600 to-blue-600 text-white px-4 py-1 rounded-full text-sm font-semibold">
                  Most Popular
                </span>
              </div>

              <div className="text-center mb-8">
                <h3 className="text-3xl font-bold mb-2 text-gray-900">Per Project</h3>
                <p className="text-gray-600">One-time payment for each project</p>
              </div>

              <div className="text-center mb-8">
                <div className="inline-flex items-baseline">
                  <span className="text-5xl font-bold text-gray-900">
                    {pricing.displayAmount}
                  </span>
                  <span className="text-xl text-gray-600 ml-2">/project</span>
                </div>
                {pricing.countryCode === 'IN' && (
                  <p className="text-sm text-gray-500 mt-2">Special pricing for India</p>
                )}
              </div>

              <ul className="space-y-4 mb-10 flex-grow">
                <li className="flex items-start">
                  <Check className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">Unlimited exports </span>
                </li>
                <li className="flex items-start">
                  <Check className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">All editing features included</span>
                </li>
                <li className="flex items-start">
                  <Check className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">Export in Full Quality</span>
                </li>
                <li className="flex items-start">
                  <Check className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700 font-semibold">No watermarks</span>
                </li>
                <li className="flex items-start">
                  <Check className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">Get Sharable Links</span>
                </li>
                <li className="flex items-start">
                  <Check className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">Priority support</span>
                </li>
              </ul>

              <Link href="/login" className="block mt-auto">
                <Button className="w-full bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white py-3 text-lg font-medium">
                  Start New Project
                </Button>
              </Link>

            </motion.div>

            {/* Enterprise Tier */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="bg-white shadow-lg rounded-3xl p-8 border border-gray-200 flex flex-col"
            >
              <div className="text-center mb-8">
                <h3 className="text-3xl font-bold mb-2 text-gray-900">Enterprise</h3>
                <p className="text-gray-600">Custom solutions for teams</p>
              </div>

              <div className="text-center mb-8">
                <div className="inline-flex items-baseline">
                  <span className="text-5xl font-bold text-gray-900">
                    Custom
                  </span>
                </div>
                <p className="text-sm text-gray-500 mt-2">Tailored to your needs</p>
              </div>

              <ul className="space-y-4 mb-10 flex-grow">
                <li className="flex items-start">
                  <Check className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">Everything in Per Project</span>
                </li>
                <li className="flex items-start">
                  <Check className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">Volume pricing</span>
                </li>
                <li className="flex items-start">
                  <Check className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">Dedicated support</span>
                </li>
                <li className="flex items-start">
                  <Check className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">Team collaboration</span>
                </li>
                <li className="flex items-start">
                  <Check className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">Custom integrations</span>
                </li>
                <li className="flex items-start">
                  <Check className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">SLA & compliance</span>
                </li>
              </ul>

              <Button
                onClick={() => setShowCalendly(true)}
                className="w-full bg-gray-900 hover:bg-gray-800 text-white py-3 text-lg font-medium mt-auto"
              >
                Get in Touch
              </Button>

            </motion.div>

          </div>

          {/* Watermark removal note */}
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
            className="mt-8 text-center"
          >
            <p className="text-sm text-gray-600">
              * Need watermark-free exports? Simply unlock when exporting your project with a one-time payment.
            </p>
          </motion.div>

          {/* Trusted by creators section - hidden */}
          {false && (
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="mt-12 text-center"
            >
              <p className="text-gray-600 mb-4">Trusted by creators worldwide</p>
              <div className="flex justify-center items-center space-x-8">
                <div className="text-center">
                  <p className="text-3xl font-bold text-gray-900">50K+</p>
                  <p className="text-sm text-gray-600">Projects Created</p>
                </div>
                <div className="text-center">
                  <p className="text-3xl font-bold text-gray-900">4.9/5</p>
                  <p className="text-sm text-gray-600">Average Rating</p>
                </div>
                <div className="text-center">
                  <p className="text-3xl font-bold text-gray-900">100+</p>
                  <p className="text-sm text-gray-600">Countries</p>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </section>

      {/* FAQ */}
      <section className="px-8 py-20">
        <div className="max-w-4xl mx-auto">
          <motion.div 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-5xl font-bold mb-4 text-gray-900">Questions & Answers</h2>
            <p className="text-xl text-gray-600">
              If you have any other questions, please get in touch
            </p>
          </motion.div>

          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.05 }}
                className="bg-white shadow-md rounded-xl border border-gray-200 overflow-hidden"
              >
                <button
                  onClick={() => setOpenFaq(openFaq === index ? null : index)}
                  className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-gray-50 transition"
                >
                  <span className="font-semibold text-gray-900">{faq.question}</span>
                  {openFaq === index ? (
                    <ChevronUp className="w-5 h-5 text-gray-400" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-gray-400" />
                  )}
                </button>
                {openFaq === index && (
                  <div className="px-6 pb-4">
                    <p className="text-gray-600">{faq.answer}</p>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300">
        <div className="max-w-7xl mx-auto px-8 py-16">
          <div className="grid grid-cols-1 md:grid-cols-6 gap-8 mb-12">
            {/* Logo and Tagline */}
            <div className="md:col-span-2">
              <div className="flex items-center space-x-2 mb-4">
                <Image src="/FilmCutLogo.png" alt="Direct Studio Logo" width={40} height={40} className="w-10 h-10 brightness-0 invert" />
                <span className="text-2xl font-bold text-white">Direct Studio</span>
              </div>
              <p className="text-gray-400 text-sm leading-relaxed">
                Professional screen recording and video editing made simple. Create stunning tutorials, demos, and presentations in minutes.
              </p>
              <div className="mt-4 flex items-center gap-2">
                <Link href="https://github.com/panchbhai1969/directstudio" target="_blank" className="text-gray-400 hover:text-white transition-colors">
                  <Github className="w-5 h-5" />
                </Link>
                <span className="text-xs bg-purple-600 text-white px-2 py-1 rounded-full font-semibold">Open Source</span>
              </div>
            </div>

            {/* Product */}
            <div>
              <h4 className="font-semibold mb-4 text-white">Product</h4>
              <ul className="space-y-3">
                <li><Link href="/#features" className="text-gray-400 hover:text-white transition-colors text-sm">Features</Link></li>
                <li><Link href="/#pricing" className="text-gray-400 hover:text-white transition-colors text-sm">Pricing</Link></li>
                <li><Link href="/login" className="text-gray-400 hover:text-white transition-colors text-sm">Editor</Link></li>
              </ul>
            </div>

            {/* Company */}
            <div>
              <h4 className="font-semibold mb-4 text-white">Company</h4>
              <ul className="space-y-3">
                <li><Link href="/compliance/contact" className="text-gray-400 hover:text-white transition-colors text-sm">Contact</Link></li>
                <li><a href="mailto:support@directstudio.io" className="text-gray-400 hover:text-white transition-colors text-sm">Email Us</a></li>
              </ul>
            </div>

            {/* Legal */}
            <div>
              <h4 className="font-semibold mb-4 text-white">Legal</h4>
              <ul className="space-y-3">
                <li><Link href="/compliance/privacy" className="text-gray-400 hover:text-white transition-colors text-sm">Privacy Policy</Link></li>
                <li><Link href="/compliance/terms" className="text-gray-400 hover:text-white transition-colors text-sm">Terms of Service</Link></li>
                <li><Link href="/compliance/cookies" className="text-gray-400 hover:text-white transition-colors text-sm">Cookie Policy</Link></li>
                <li><Link href="/compliance/gdpr" className="text-gray-400 hover:text-white transition-colors text-sm">GDPR</Link></li>
              </ul>
            </div>

            {/* Policies */}
            <div>
              <h4 className="font-semibold mb-4 text-white">Policies</h4>
              <ul className="space-y-3">
                <li><Link href="/compliance/refund" className="text-gray-400 hover:text-white transition-colors text-sm">Refund Policy</Link></li>
                <li><Link href="/compliance" className="text-gray-400 hover:text-white transition-colors text-sm">All Policies</Link></li>
              </ul>
            </div>
          </div>
          
          {/* Bottom Bar */}
          <div className="pt-8 border-t border-gray-800">
            <div className="flex flex-col md:flex-row justify-center items-center">
              <p className="text-gray-500 text-sm">
                © 2024 Direct Studio. All rights reserved.
              </p>
            </div>
          </div>
        </div>
      </footer>

      {/* Calendly Dialog for Enterprise Contact */}
      <CalendlyDialog
        open={showCalendly}
        onOpenChange={setShowCalendly}
      />
    </div>
  );
}
