
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { X, Upload, Sparkles, Loader2, Scissors, Music, Play, Disc, AudioLines, Trash2, Sun, Smartphone, Type, Square, RectangleHorizontal, Monitor, SlidersHorizontal, Hash, ChevronRight, ChevronLeft, Check, User as UserIcon, Search, Headphones, Music2, Volume2, Volume1, Clock, RotateCcw, Wand2, Type as TitleIcon, FileMusic, Image as ImageIcon, Plus, AlertCircle, RefreshCw, Save, FolderOpen, Calendar, MoreVertical } from 'lucide-react';
import { Video, User, VideoEffect, VideoSegment, TransitionType, SubtitleSegment } from '../types.ts';
import { generateSmartCaption, transcribeVideo, suggestHashtags } from '../services/geminiService.ts';

interface VideoUploadProps {
  user: User; // Use the actual logged in user
  onClose: () => void;
  onUpload: (video: Video) => void;
}

interface Draft {
  id: string;
  name: string;
  timestamp: number;
  videoData: {
    base64: string;
    type: string;
  };
  metadata: {
    title: string;
    caption: string;
    segments: VideoSegment[];
    subtitleSegments: SubtitleSegment[];
    effectName: string; // Store name to map back to EFFECTS
    brightness: number;
    contrast: number;
    saturation: number;
    aspectRatio: any;
    music: {
      track: typeof TRACKS[0];
      startTime: number;
      volume: number;
      originalVolume: number;
    };
    duration: number;
  };
}

const EFFECTS: { name: string; config: VideoEffect }[] = [
  { name: 'Normal', config: { filter: 'none', transform: 'none', playbackRate: 1 } },
  { name: 'VHS', config: { className: 'effect-vhs', playbackRate: 1 } },
  { name: 'Glitch', config: { className: 'effect-glitch', playbackRate: 1 } },
  { name: 'Disco', config: { className: 'effect-disco', playbackRate: 1 } },
  { name: 'SlowMo', config: { filter: 'none', transform: 'none', playbackRate: 0.6 } },
  { name: 'B&W', config: { filter: 'grayscale(100%)', transform: 'none', playbackRate: 1 } },
  { name: 'Mirror', config: { filter: 'none', transform: 'scaleX(-1)', playbackRate: 1 } },
  { name: 'Retro', config: { filter: 'sepia(80%)', transform: 'none', playbackRate: 1 } },
  { name: 'Zoom', config: { filter: 'none', transform: 'scale(1.1)', playbackRate: 1 } },
];

const TRACKS = [
  { id: 'original', name: 'Original Only', artist: 'Captured Audio', url: null, cover: 'original', category: 'Live' },
  { id: '1', name: 'Chill Lofi Vibes', artist: 'Lo-Fi Girl', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', cover: 'lofi', trending: true, category: 'Chill' },
  { id: '2', name: 'Neon Dreams', artist: 'Synthwave Pro', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3', cover: 'synth', trending: false, category: 'Electronic' },
  { id: '3', name: 'Cyberpunk Pulse', artist: 'Night Drive', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3', cover: 'cyber', trending: true, category: 'Electronic' },
  { id: '4', name: 'Soulful Acoustic', artist: 'Forest Echo', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3', cover: 'acoustic', trending: false, category: 'Acoustic' },
  { id: '5', name: 'Bass Drop Mix', artist: 'Club Fury', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3', cover: 'edm', trending: true, category: 'Party' },
  { id: '6', name: 'Midnight Jazz', artist: 'Blue Note', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3', cover: 'jazz', trending: false, category: 'Chill' },
  { id: '7', name: 'Summer Breeze', artist: 'Island Vibes', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3', cover: 'summer', trending: true, category: 'Acoustic' },
  { id: '8', name: 'Techno Storm', artist: 'Grid Runner', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3', cover: 'techno', trending: false, category: 'Electronic' },
  { id: '9', name: 'Happy Ukulele', artist: 'Sunshine Band', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3', cover: 'ukulele', trending: false, category: 'Acoustic' },
];

const formatTime = (seconds: number) => {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const base64 = (reader.result as string).split(',')[1];
      resolve(base64);
    };
    reader.onerror = error => reject(error);
  });
};

const base64ToFile = (base64: string, mimeType: string, fileName: string): File => {
  const byteString = atob(base64);
  const ab = new ArrayBuffer(byteString.length);
  const ia = new Uint8Array(ab);
  for (let i = 0; i < byteString.length; i++) {
    ia[i] = byteString.charCodeAt(i);
  }
  return new File([ab], fileName, { type: mimeType });
};

export default function VideoUpload({ user, onClose, onUpload }: VideoUploadProps) {
  const [step, setStep] = useState<'SELECT' | 'EDIT' | 'POST' | 'DRAFTS'>('SELECT');
  const [activeTab, setActiveTab] = useState<'none' | 'clips' | 'effects' | 'adjust' | 'audio' | 'captions'>('none');
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [subtitleSegments, setSubtitleSegments] = useState<SubtitleSegment[]>([]);
  const [segments, setSegments] = useState<VideoSegment[]>([]);
  const [activeSegmentIndex, setActiveSegmentIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [transitionEffect, setTransitionEffect] = useState<TransitionType>('none');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [transcriptionError, setTranscriptionError] = useState<string | null>(null);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [selectedEffect, setSelectedEffect] = useState(EFFECTS[0]);
  const [selectedTrack, setSelectedTrack] = useState(TRACKS[0]);
  const [musicStartTime, setMusicStartTime] = useState(0);
  const [musicVolume, setMusicVolume] = useState(0.8);
  const [originalVolume, setOriginalVolume] = useState(1.0);
  const [coverUrl, setCoverUrl] = useState<string | undefined>(undefined);
  const [brightness, setBrightness] = useState(1);
  const [contrast, setContrast] = useState(1);
  const [saturation, setSaturation] = useState(1);
  const [aspectRatio, setAspectRatio] = useState<VideoEffect['aspectRatio']>('9/16');
  const [musicSearch, setMusicSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Trending');

  // Drafts State
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [showSaveDraftModal, setShowSaveDraftModal] = useState(false);
  const [draftName, setDraftName] = useState('');
  const [isSavingDraft, setIsSavingDraft] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const musicInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);
  const previewVideoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    // Load drafts
    try {
      const saved = localStorage.getItem('yola_drafts');
      if (saved) {
        setDrafts(JSON.parse(saved));
      }
    } catch (e) {
      console.error("Failed to load drafts", e);
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = "";
      }
    };
  }, []);

  const handleAutoTranscribe = async (targetFile: File) => {
    if (!targetFile) return;
    setIsTranscribing(true);
    setTranscriptionError(null);
    try {
      const base64 = await fileToBase64(targetFile);
      const res = await transcribeVideo(base64, targetFile.type);
      if (res) setSubtitleSegments(res);
    } catch (error: any) {
      console.error("Transcription Failed:", error);
      if (error.message === 'API_LIMIT_REACHED') {
        setTranscriptionError('Rate limit reached. Please wait a moment and try again.');
      } else {
        setTranscriptionError('Failed to transcribe video. Proceeding without captions.');
      }
    } finally {
      setIsTranscribing(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (selectedFile.type.startsWith('video/')) {
        setFile(selectedFile);
        const url = URL.createObjectURL(selectedFile);
        setPreviewUrl(url);
        setStep('EDIT');
        setIsPaused(false);
        handleAutoTranscribe(selectedFile);
      }
    }
  };

  const handleMusicUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const musicFile = e.target.files?.[0];
    if (musicFile) {
      const url = URL.createObjectURL(musicFile);
      const customTrack = {
        id: `custom-${Date.now()}`,
        name: musicFile.name,
        artist: 'My Upload',
        url: url,
        cover: 'custom',
        trending: false,
        category: 'Custom'
      };
      setSelectedTrack(customTrack);
    }
  };

  const handleCoverUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const imgFile = e.target.files?.[0];
    if (imgFile) {
      const url = URL.createObjectURL(imgFile);
      setCoverUrl(url);
    }
  };

  const handleLoadedMetadata = (e: React.SyntheticEvent<HTMLVideoElement>) => {
    const d = e.currentTarget.duration;
    setDuration(d);
    if (segments.length === 0) {
      setSegments([{ id: 'default', startTime: 0, endTime: d, transition: 'none' }]);
    }
    setTimeout(() => captureCover(), 500);
  };

  const captureCover = () => {
    const video = previewVideoRef.current;
    if (!video) return;
    const canvas = canvasRef.current || document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
      setCoverUrl(dataUrl);
    }
  };

  const activeSubtitle = useMemo(() => {
    return subtitleSegments.find(s => currentTime >= s.start && currentTime <= s.end);
  }, [subtitleSegments, currentTime]);

  useEffect(() => {
    let isMounted = true;
    const video = previewVideoRef.current;
    if (!video || segments.length === 0) return;
    video.playbackRate = selectedEffect.config.playbackRate || 1;
    
    const handleTimeUpdate = () => {
      if (!isMounted) return;
      const activeSeg = segments[activeSegmentIndex];
      if (!activeSeg) return;
      setCurrentTime(video.currentTime);
      if (video.currentTime >= activeSeg.endTime) {
        const nextIndex = (activeSegmentIndex + 1) % segments.length;
        if (activeSeg.transition !== 'none') {
            setTransitionEffect(activeSeg.transition);
            setIsTransitioning(true);
            setTimeout(() => { if (isMounted) setIsTransitioning(false); }, 500);
        }
        video.currentTime = segments[nextIndex].startTime;
        setActiveSegmentIndex(nextIndex);
        if (nextIndex === 0 && audioRef.current && selectedTrack.url) {
            audioRef.current.currentTime = musicStartTime;
            if (!isPaused) audioRef.current.play().catch(() => {});
        }
      }
    };
    video.addEventListener('timeupdate', handleTimeUpdate);
    return () => {
      isMounted = false;
      video.removeEventListener('timeupdate', handleTimeUpdate);
    };
  }, [segments, activeSegmentIndex, selectedEffect, selectedTrack, musicStartTime, isPaused]);

  useEffect(() => {
    if (previewVideoRef.current) {
      previewVideoRef.current.volume = originalVolume;
      previewVideoRef.current.muted = originalVolume === 0;
    }
    if (audioRef.current) audioRef.current.volume = musicVolume;
  }, [originalVolume, musicVolume]);

  useEffect(() => {
    let isMounted = true;
    const playMedia = async () => {
      if (isPaused) {
        previewVideoRef.current?.pause();
        audioRef.current?.pause();
      } else {
        try {
          if (previewVideoRef.current) await previewVideoRef.current.play();
          if (selectedTrack.url && audioRef.current) {
              audioRef.current.currentTime = musicStartTime + (previewVideoRef.current?.currentTime || 0);
              await audioRef.current.play();
          }
        } catch (e) {
          if (isMounted) console.warn("Preview playback interrupted");
        }
      }
    };
    playMedia();
    return () => { isMounted = false; };
  }, [isPaused, selectedTrack, musicStartTime]);

  useEffect(() => {
    if (selectedTrack.url) {
      if (!audioRef.current) {
        audioRef.current = new Audio();
      }
      audioRef.current.src = selectedTrack.url;
      audioRef.current.volume = musicVolume;
      if (previewUrl && !isPaused) {
        audioRef.current.currentTime = musicStartTime;
        audioRef.current.play().catch(() => {});
      }
    } else {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = "";
      }
    }
  }, [selectedTrack, previewUrl]);

  const togglePlayback = () => setIsPaused(!isPaused);

  const handleGenerateCaption = async () => {
    setIsGenerating(true);
    const smartCaption = await generateSmartCaption(caption || "a cool video");
    setCaption(smartCaption || "Check out my new video! ✨ #YolaTalk");
    setIsGenerating(false);
  };

  const handleSuggestHashtags = async () => {
    if (!caption.trim()) return;
    const hashtags = await suggestHashtags(caption);
    if (hashtags) setCaption(prev => prev.trim() + " " + hashtags);
  };

  const handleSubmit = () => {
    if (!file || !previewUrl) return;
    if (audioRef.current) { audioRef.current.pause(); audioRef.current.src = ""; }
    
    onUpload({
      id: Date.now().toString(),
      url: previewUrl,
      author: user, // Using actual logged in user
      title: title || undefined,
      caption: caption || 'No caption',
      tags: caption.match(/#\w+/g) || [],
      likes: 0, comments: 0, shares: 0,
      musicName: selectedTrack.url ? selectedTrack.name : `Original Audio - ${user.username}`,
      musicUrl: selectedTrack.url || undefined,
      musicStartTime: selectedTrack.url ? musicStartTime : undefined,
      musicVolume: selectedTrack.url ? musicVolume : undefined,
      originalVolume: originalVolume,
      coverUrl: coverUrl,
      duration,
      segments: segments,
      subtitles: subtitleSegments,
      visualEffect: { ...selectedEffect.config, brightness, contrast, saturation, aspectRatio },
    });
  };

  // --- Draft Logic ---
  const handleSaveDraft = async () => {
    if (!file || !draftName.trim()) return;
    setIsSavingDraft(true);
    
    try {
        const base64 = await fileToBase64(file);
        
        const newDraft: Draft = {
            id: Date.now().toString(),
            name: draftName,
            timestamp: Date.now(),
            videoData: {
                base64: base64,
                type: file.type
            },
            metadata: {
                title, caption, segments, subtitleSegments,
                effectName: selectedEffect.name,
                brightness, contrast, saturation, aspectRatio,
                music: {
                    track: selectedTrack,
                    startTime: musicStartTime,
                    volume: musicVolume,
                    originalVolume: originalVolume
                },
                duration
            }
        };

        const updatedDrafts = [newDraft, ...drafts];
        // Try to save
        localStorage.setItem('yola_drafts', JSON.stringify(updatedDrafts));
        setDrafts(updatedDrafts);
        setShowSaveDraftModal(false);
        setDraftName('');
        onClose(); // Close uploader on save
        alert("Draft saved successfully!");
    } catch (e) {
        console.error(e);
        alert("Storage Full: Could not save video draft. Try deleting old drafts or uploading a shorter clip.");
    } finally {
        setIsSavingDraft(false);
    }
  };

  const handleDeleteDraft = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if(confirm("Delete this draft permanently?")) {
        const updated = drafts.filter(d => d.id !== id);
        setDrafts(updated);
        localStorage.setItem('yola_drafts', JSON.stringify(updated));
    }
  };

  const handleLoadDraft = (draft: Draft) => {
    try {
        const loadedFile = base64ToFile(draft.videoData.base64, draft.videoData.type, "draft_video");
        const url = URL.createObjectURL(loadedFile);
        
        setFile(loadedFile);
        setPreviewUrl(url);
        setTitle(draft.metadata.title);
        setCaption(draft.metadata.caption);
        setSegments(draft.metadata.segments);
        setSubtitleSegments(draft.metadata.subtitleSegments);
        
        const effect = EFFECTS.find(e => e.name === draft.metadata.effectName) || EFFECTS[0];
        setSelectedEffect(effect);
        setBrightness(draft.metadata.brightness);
        setContrast(draft.metadata.contrast);
        setSaturation(draft.metadata.saturation);
        setAspectRatio(draft.metadata.aspectRatio);
        
        if (draft.metadata.music) {
            setSelectedTrack(draft.metadata.music.track);
            setMusicStartTime(draft.metadata.music.startTime);
            setMusicVolume(draft.metadata.music.volume);
            setOriginalVolume(draft.metadata.music.originalVolume);
        }
        
        setDuration(draft.metadata.duration);
        setStep('EDIT');
    } catch (e) {
        alert("Failed to load draft. Data might be corrupted.");
    }
  };

  const filteredTracks = useMemo(() => {
    return TRACKS.filter(t => {
        const matchesSearch = t.name.toLowerCase().includes(musicSearch.toLowerCase()) || t.artist.toLowerCase().includes(musicSearch.toLowerCase());
        const matchesCategory = selectedCategory === 'Trending' 
            ? t.trending === true 
            : (selectedCategory === 'All' ? true : t.category === selectedCategory);
        return matchesSearch && (selectedCategory === 'Trending' ? t.trending : matchesCategory);
    });
  }, [musicSearch, selectedCategory]);

  const filterString = `${selectedEffect.config.filter || ''} brightness(${brightness}) contrast(${contrast}) saturate(${saturation})`.trim();

  const handleAddSegment = () => {
    const lastSeg = segments[segments.length - 1];
    const newSeg: VideoSegment = { id: Date.now().toString(), startTime: lastSeg?.endTime || 0, endTime: Math.min((lastSeg?.endTime || 0) + 5, duration), transition: 'none' };
    setSegments([...segments, newSeg]);
    setActiveSegmentIndex(segments.length);
    if (previewVideoRef.current) previewVideoRef.current.currentTime = newSeg.startTime;
  };

  const updateSegment = (index: number, updates: Partial<VideoSegment>) => {
    setSegments(prev => prev.map((seg, i) => i === index ? { ...seg, ...updates } : seg));
  };

  return (
    <div className="fixed inset-0 bg-black z-[100] flex flex-col items-center justify-center">
      <div className="absolute top-0 left-0 right-0 h-16 flex items-center justify-between px-4 z-[110]">
        <button onClick={onClose} className="p-2 text-white hover:bg-white/10 rounded-full transition-colors">
          <X size={24} />
        </button>
        {step === 'EDIT' && (
          <div className="flex items-center gap-1 text-white font-bold bg-white/10 px-4 py-2 rounded-full cursor-pointer hover:bg-white/20 transition-all border border-white/5" onClick={() => setActiveTab('audio')}>
            <Music size={16} className="text-rose-500" />
            <span className="text-sm truncate max-w-[150px]">{selectedTrack.name}</span>
            <ChevronRight size={14} className="opacity-50" />
          </div>
        )}
        {(step === 'POST' || step === 'DRAFTS') && (
            <button onClick={() => setStep(step === 'DRAFTS' ? 'SELECT' : 'EDIT')} className="p-2 text-white hover:bg-white/10 rounded-full">
                <ChevronLeft size={24} />
            </button>
        )}
        <div className="w-10"></div>
      </div>

      {step === 'SELECT' && (
        <div className="flex flex-col items-center gap-8 animate-in fade-in duration-500 px-6 text-center w-full max-w-md">
          <div 
            onClick={() => fileInputRef.current?.click()} 
            className="w-full aspect-square max-w-[250px] border-4 border-dashed border-zinc-800 rounded-[3rem] flex flex-col items-center justify-center gap-4 cursor-pointer hover:border-rose-500 hover:bg-rose-500/5 transition-all group"
          >
            <Upload size={48} className="text-zinc-500 group-hover:text-rose-500 transition-colors" />
            <p className="font-bold text-zinc-300">Choose Video</p>
          </div>
          
          <button 
             onClick={() => setStep('DRAFTS')}
             className="w-full max-w-[250px] bg-zinc-900 border border-white/10 rounded-2xl p-4 flex items-center justify-between group hover:bg-zinc-800 transition-colors"
          >
             <div className="flex items-center gap-4 text-zinc-300 group-hover:text-white">
                <FolderOpen size={24} className="text-rose-500" />
                <div className="text-left">
                   <p className="font-bold text-sm">Drafts</p>
                   <p className="text-[10px] text-zinc-500 uppercase tracking-widest">{drafts.length} Saved</p>
                </div>
             </div>
             <ChevronRight size={20} className="text-zinc-600 group-hover:text-white" />
          </button>

          <div className="space-y-2 mt-4">
            <h2 className="text-2xl font-black text-white">Share your vibe, {user.username}</h2>
            <p className="text-zinc-500 max-w-xs mx-auto">Upload a clip to start editing and sharing with the world.</p>
          </div>
        </div>
      )}

      {step === 'DRAFTS' && (
        <div className="w-full max-w-lg h-full flex flex-col pt-20 pb-6 px-4 animate-in fade-in duration-300">
           <h2 className="text-2xl font-black text-white mb-6 px-2 flex items-center gap-3">
              <FolderOpen className="text-rose-500" /> Drafts ({drafts.length})
           </h2>
           {drafts.length === 0 ? (
             <div className="flex-1 flex flex-col items-center justify-center text-zinc-600 gap-4">
                <FolderOpen size={64} strokeWidth={1} />
                <p className="font-bold uppercase tracking-widest text-xs">No drafts saved</p>
             </div>
           ) : (
             <div className="grid grid-cols-2 gap-4 overflow-y-auto pb-20 no-scrollbar">
                {drafts.map(draft => (
                  <div key={draft.id} onClick={() => handleLoadDraft(draft)} className="bg-zinc-900 border border-white/5 rounded-2xl overflow-hidden cursor-pointer group hover:border-rose-500/50 transition-all relative">
                     <div className="aspect-[9/16] bg-black flex items-center justify-center">
                        <Play className="text-white opacity-50 group-hover:opacity-100 group-hover:scale-110 transition-all" />
                     </div>
                     <div className="p-3">
                        <h4 className="font-bold text-white text-sm truncate">{draft.name}</h4>
                        <div className="flex items-center gap-2 text-[10px] text-zinc-500 font-bold uppercase mt-1">
                           <Calendar size={10} />
                           {new Date(draft.timestamp).toLocaleDateString()}
                        </div>
                     </div>
                     <button 
                       onClick={(e) => handleDeleteDraft(draft.id, e)}
                       className="absolute top-2 right-2 p-2 bg-black/60 backdrop-blur-md rounded-full text-white/50 hover:text-rose-500 hover:bg-black transition-all opacity-0 group-hover:opacity-100"
                     >
                       <Trash2 size={14} />
                     </button>
                  </div>
                ))}
             </div>
           )}
        </div>
      )}

      {step === 'EDIT' && (
        <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
          <div className="relative w-full max-w-md h-full bg-black shadow-2xl overflow-hidden">
            <video 
              ref={previewVideoRef} src={previewUrl!} 
              className={`w-full h-full object-cover transition-all duration-700 ${selectedEffect.config.className || ''}`}
              style={{ filter: filterString, transform: selectedEffect.config.transform || 'none' }}
              autoPlay loop={false} onLoadedMetadata={handleLoadedMetadata} onClick={togglePlayback}
            />

            {isTranscribing && (
              <div className="absolute top-20 left-1/2 -translate-x-1/2 z-50 animate-in slide-in-from-top-4 duration-500">
                <div className="bg-white/10 backdrop-blur-xl border border-white/10 rounded-full px-5 py-2.5 flex items-center gap-3 shadow-2xl">
                   <Loader2 size={16} className="text-rose-500 animate-spin" />
                   <span className="text-[10px] font-black text-white uppercase tracking-widest">AI transcribing...</span>
                </div>
              </div>
            )}

            {transcriptionError && activeTab !== 'captions' && (
              <div className="absolute top-20 left-1/2 -translate-x-1/2 z-50 animate-in slide-in-from-top-4 duration-500">
                <div className="bg-rose-500/10 backdrop-blur-xl border border-rose-500/20 rounded-full px-5 py-2.5 flex items-center gap-3 shadow-2xl">
                   <AlertCircle size={16} className="text-rose-500" />
                   <span className="text-[10px] font-black text-white uppercase tracking-widest">AI Limit Reached</span>
                </div>
              </div>
            )}

            {activeSubtitle && (
              <div className="absolute bottom-24 left-0 right-0 px-8 pointer-events-none text-center animate-in fade-in slide-in-from-bottom-2 duration-300">
                <p className="inline-block bg-black/60 backdrop-blur-xl text-white text-[13px] px-4 py-2 rounded-2xl shadow-2xl border border-white/10 font-bold leading-snug">
                    {activeSubtitle.text}
                </p>
              </div>
            )}

            {isPaused && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none bg-black/40">
                    <Play size={64} className="text-white fill-white opacity-80" />
                </div>
            )}

            <div className="absolute right-4 top-1/2 -translate-y-1/2 flex flex-col gap-6 z-20">
              <button onClick={() => setActiveTab('audio')} className="flex flex-col items-center gap-1 group">
                <div className={`p-3 rounded-full backdrop-blur-md transition-all ${activeTab === 'audio' ? 'bg-rose-500 text-white' : 'bg-black/40 text-white hover:bg-black/60'}`}>
                  <Music2 size={20} />
                </div>
                <span className="text-[10px] font-bold text-white drop-shadow-lg">Music</span>
              </button>
              <button onClick={() => setActiveTab('captions')} className="flex flex-col items-center gap-1 group">
                <div className={`p-3 rounded-full backdrop-blur-md transition-all ${activeTab === 'captions' ? 'bg-rose-500 text-white' : 'bg-black/40 text-white hover:bg-black/60'} ${transcriptionError ? 'border border-rose-500/50' : ''}`}>
                  {isTranscribing ? <Loader2 size={20} className="animate-spin" /> : transcriptionError ? <AlertCircle size={20} className="text-rose-500" /> : <Type size={20} />}
                </div>
                <span className="text-[10px] font-bold text-white drop-shadow-lg">Captions</span>
              </button>
              <button onClick={() => setActiveTab('effects')} className="flex flex-col items-center gap-1 group">
                <div className={`p-3 rounded-full backdrop-blur-md transition-all ${activeTab === 'effects' ? 'bg-rose-500 text-white' : 'bg-black/40 text-white hover:bg-black/60'}`}>
                  <Sparkles size={20} />
                </div>
                <span className="text-[10px] font-bold text-white drop-shadow-lg">Effects</span>
              </button>
              <button onClick={() => setActiveTab('clips')} className="flex flex-col items-center gap-1 group">
                <div className={`p-3 rounded-full backdrop-blur-md transition-all ${activeTab === 'clips' ? 'bg-rose-500 text-white' : 'bg-black/40 text-white hover:bg-black/60'}`}>
                  <Scissors size={20} />
                </div>
                <span className="text-[10px] font-bold text-white drop-shadow-lg">Trim</span>
              </button>
            </div>
          </div>

          <div className="fixed bottom-0 left-0 right-0 h-32 flex items-center justify-center px-10 bg-gradient-to-t from-black to-transparent z-50">
             <button 
                onClick={() => setStep('POST')}
                className="bg-rose-500 hover:bg-rose-600 text-white font-black px-16 py-4 rounded-full flex items-center gap-2 shadow-2xl transition-all active:scale-95 text-lg"
             >
                Next <ChevronRight size={20} />
             </button>
          </div>

          {activeTab !== 'none' && (
            <div className="absolute inset-0 z-[120] flex flex-col items-center justify-end">
              <div className="absolute inset-0 bg-black/60" onClick={() => setActiveTab('none')} />
              <div className="relative w-full max-w-2xl bg-zinc-950 rounded-t-[2.5rem] p-6 pb-12 shadow-[0_-20px_60px_rgba(0,0,0,0.8)] border-t border-white/5 animate-in slide-in-from-bottom duration-300">
                <div className="flex items-center justify-between mb-8">
                    <h3 className="text-xl font-black text-white uppercase tracking-widest flex items-center gap-3">
                        {activeTab === 'audio' && <Music className="text-rose-500" />}
                        {activeTab === 'effects' && <Sparkles className="text-rose-500" />}
                        {activeTab === 'captions' && <Type className="text-rose-500" />}
                        {activeTab === 'clips' && <Scissors className="text-rose-500" />}
                        {activeTab}
                    </h3>
                    <button onClick={() => setActiveTab('none')} className="p-2 bg-zinc-900 rounded-full text-zinc-400 hover:text-white transition-colors">
                        <Check size={24} />
                    </button>
                </div>

                <div className="max-h-[50vh] overflow-y-auto no-scrollbar pb-6 px-1">
                  {activeTab === 'audio' && (
                    <div className="space-y-8">
                        <div className="bg-zinc-900/50 p-6 rounded-3xl border border-white/5 space-y-6">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Audio Mixer</span>
                                <button onClick={() => { setOriginalVolume(1.0); setMusicVolume(0.8); }} className="text-rose-500 text-[10px] font-black flex items-center gap-1 uppercase">
                                    <RotateCcw size={10} /> Reset
                                </button>
                            </div>
                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <div className="flex justify-between text-[10px] font-bold text-white uppercase opacity-70">
                                        <div className="flex items-center gap-2"><Volume2 size={12} /> Original Sound</div>
                                        <span>{Math.round(originalVolume * 100)}%</span>
                                    </div>
                                    <input type="range" min="0" max="1" step="0.01" value={originalVolume} onChange={(e) => setOriginalVolume(parseFloat(e.target.value))} className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-rose-500" />
                                </div>
                                <div className="space-y-2">
                                    <div className="flex justify-between text-[10px] font-bold text-white uppercase opacity-70">
                                        <div className="flex items-center gap-2"><Music size={12} /> Added Music</div>
                                        <span>{Math.round(musicVolume * 100)}%</span>
                                    </div>
                                    <input type="range" min="0" max="1" step="0.01" value={musicVolume} onChange={(e) => setMusicVolume(parseFloat(e.target.value))} className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-rose-500" />
                                </div>
                            </div>
                        </div>

                        {/* Upload Music Button */}
                        <div className="flex gap-4">
                            <button 
                                onClick={() => musicInputRef.current?.click()}
                                className="flex-1 flex items-center justify-center gap-3 bg-white/5 hover:bg-white/10 border border-white/10 p-5 rounded-2xl transition-all"
                            >
                                <FileMusic size={20} className="text-rose-500" />
                                <span className="text-xs font-black uppercase text-white">Upload Music</span>
                            </button>
                            <input type="file" ref={musicInputRef} onChange={handleMusicUpload} accept="audio/*" className="hidden" />
                        </div>

                        <div className="relative">
                            <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" />
                            <input 
                                type="text" value={musicSearch} onChange={(e) => setMusicSearch(e.target.value)}
                                placeholder="Search songs or artists..." className="w-full bg-zinc-900 border border-white/5 rounded-2xl py-4 pl-12 pr-4 text-base outline-none text-white font-medium focus:border-rose-500/50 transition-all shadow-inner" 
                            />
                        </div>
                        
                        <div className="flex gap-3 overflow-x-auto no-scrollbar">
                           {['Trending', 'All', 'Chill', 'Electronic', 'Party', 'Acoustic'].map(cat => (
                             <button 
                                key={cat} 
                                onClick={() => setSelectedCategory(cat)}
                                className={`whitespace-nowrap px-6 py-2 rounded-full text-xs font-bold transition-all border ${selectedCategory === cat ? 'bg-rose-500 text-white border-rose-500' : 'bg-zinc-900 text-zinc-400 border-white/5 hover:bg-zinc-800'}`}
                             >
                                {cat}
                             </button>
                           ))}
                        </div>

                        <div className="grid grid-cols-1 gap-3">
                            {filteredTracks.map(track => (
                                <button key={track.id} onClick={() => setSelectedTrack(track)} className={`flex items-center gap-4 p-4 rounded-2xl border transition-all ${selectedTrack.id === track.id ? 'bg-rose-500/10 border-rose-500' : 'bg-zinc-900/50 border-white/5 hover:bg-zinc-900'}`}>
                                    <div className="relative w-14 h-14 rounded-xl bg-zinc-800 flex items-center justify-center overflow-hidden shrink-0 shadow-lg">
                                        {track.id === 'original' ? <Music size={24} className="text-zinc-600" /> : <img src={`https://picsum.photos/seed/${track.cover}/80/80`} className="w-full h-full object-cover" />}
                                        {selectedTrack.id === track.id && <div className="absolute inset-0 bg-rose-500/40 flex items-center justify-center"><Check size={20} className="text-white" /></div>}
                                    </div>
                                    <div className="flex-1 text-left min-w-0">
                                        <p className="text-sm font-bold text-white truncate">{track.name}</p>
                                        <p className="text-[10px] text-zinc-500 uppercase font-black tracking-widest mt-0.5">{track.artist}</p>
                                    </div>
                                    {track.trending && <div className="bg-rose-500/20 px-2 py-0.5 rounded text-[8px] font-black text-rose-500 uppercase">Trend</div>}
                                </button>
                            ))}
                        </div>
                    </div>
                  )}

                  {activeTab === 'effects' && (
                    <div className="grid grid-cols-3 gap-4">
                        {EFFECTS.map(fx => (
                            <button key={fx.name} onClick={() => setSelectedEffect(fx)} className={`flex flex-col items-center gap-3 p-6 rounded-3xl border transition-all ${selectedEffect.name === fx.name ? 'bg-rose-500 text-white shadow-xl shadow-rose-900/20' : 'bg-zinc-900 border-white/5 text-zinc-500 hover:text-white'}`}>
                                <div className={`p-3 rounded-2xl ${selectedEffect.name === fx.name ? 'bg-white/20' : 'bg-zinc-800'}`}>
                                    <Sparkles size={24} />
                                </div>
                                <span className="text-[10px] font-black uppercase tracking-widest">{fx.name}</span>
                            </button>
                        ))}
                    </div>
                  )}

                  {activeTab === 'captions' && (
                    <div className="space-y-6">
                        <div className="bg-rose-500/10 border border-rose-500/20 rounded-3xl p-6 flex flex-col items-center text-center gap-4">
                           <div className={`p-4 ${transcriptionError ? 'bg-zinc-800' : 'bg-rose-500'} rounded-full shadow-lg transition-colors`}>
                              {isTranscribing ? <Loader2 size={32} className="text-white animate-spin" /> : transcriptionError ? <AlertCircle size={32} className="text-rose-500" /> : <Wand2 size={32} className="text-white" />}
                           </div>
                           <h4 className="text-white font-black uppercase tracking-widest text-sm mb-1">
                              {transcriptionError ? 'AI Limit Reached' : 'AI Smart Captions'}
                           </h4>
                           {transcriptionError && (
                             <div className="space-y-4">
                               <p className="text-zinc-500 text-xs px-4">{transcriptionError}</p>
                               <button 
                                 onClick={() => file && handleAutoTranscribe(file)}
                                 className="bg-rose-500 text-white px-6 py-2 rounded-full font-black text-[10px] uppercase tracking-widest flex items-center gap-2 hover:bg-rose-600 transition-all mx-auto"
                               >
                                 <RefreshCw size={12} /> Try Again
                               </button>
                             </div>
                           )}
                        </div>

                        <div className="space-y-3">
                            {subtitleSegments.length > 0 ? subtitleSegments.map((seg, idx) => (
                                <div key={idx} className="bg-zinc-900 border border-white/5 rounded-2xl p-4 flex items-center justify-between gap-4 group hover:border-white/10 transition-colors">
                                    <span className="text-[10px] font-black text-zinc-600 w-16 font-mono">{formatTime(seg.start)}</span>
                                    <input 
                                      value={seg.text} 
                                      onChange={(e) => { const n = [...subtitleSegments]; n[idx].text = e.target.value; setSubtitleSegments(n); }} 
                                      className="flex-1 bg-transparent border-none text-sm font-bold text-white outline-none focus:text-rose-500 transition-colors" 
                                    />
                                    <button 
                                      onClick={() => setSubtitleSegments(subtitleSegments.filter((_, i) => i !== idx))}
                                      className="opacity-0 group-hover:opacity-100 p-1 text-zinc-600 hover:text-rose-500 transition-all"
                                    >
                                       <Trash2 size={14} />
                                    </button>
                                </div>
                            )) : !isTranscribing && !transcriptionError && (
                               <div className="py-12 text-center text-zinc-600 flex flex-col items-center gap-4">
                                  <Type size={32} strokeWidth={1} />
                                  <p className="text-[10px] font-black uppercase tracking-widest">No captions generated</p>
                               </div>
                            )}
                        </div>
                    </div>
                  )}

                  {activeTab === 'clips' && (
                    <div className="space-y-6">
                        <div className="flex items-center justify-between px-2">
                            <span className="text-xs font-black text-zinc-500 uppercase tracking-widest">Video Segments</span>
                            <button onClick={handleAddSegment} className="bg-rose-500/10 text-rose-500 px-4 py-2 rounded-full font-black text-[10px] uppercase tracking-widest hover:bg-rose-500 hover:text-white transition-all">
                                + ADD CLIP
                            </button>
                        </div>
                        <div className="space-y-4">
                            {segments.map((seg, idx) => (
                                <div key={idx} onClick={() => { setActiveSegmentIndex(idx); if(previewVideoRef.current) previewVideoRef.current.currentTime = seg.startTime; }} className={`p-5 rounded-3xl border transition-all cursor-pointer ${activeSegmentIndex === idx ? 'bg-rose-500/10 border-rose-500 shadow-lg shadow-rose-900/10' : 'bg-zinc-900 border-white/5 hover:border-white/20'}`}>
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="flex items-center gap-3">
                                            <div className={`w-2 h-2 rounded-full ${activeSegmentIndex === idx ? 'bg-rose-500 animate-pulse' : 'bg-zinc-700'}`} />
                                            <span className="text-[10px] font-black text-white tracking-widest uppercase">CLIP {idx+1}</span>
                                        </div>
                                        {segments.length > 1 && <Trash2 size={16} className="text-zinc-600 hover:text-rose-500 transition-colors" onClick={(e) => { e.stopPropagation(); setSegments(segments.filter((_,i) => i !== idx)); }} />}
                                    </div>
                                    <div className="flex justify-between text-[10px] font-black text-zinc-500 mb-3 uppercase tracking-tighter">
                                        <span className="bg-zinc-950 px-2 py-1 rounded-md">{formatTime(seg.startTime)}</span>
                                        <span className="bg-zinc-950 px-2 py-1 rounded-md">{formatTime(seg.endTime)}</span>
                                    </div>
                                    <div className="relative h-2 bg-zinc-950 rounded-full overflow-hidden">
                                        <div className="absolute h-full bg-rose-500/40" style={{ left: `${(seg.startTime/duration)*100}%`, width: `${((seg.endTime-seg.startTime)/duration)*100}%` }} />
                                        <input type="range" min={0} max={duration} step={0.01} value={seg.startTime} onChange={(e) => updateSegment(idx, { startTime: parseFloat(e.target.value) })} className="absolute inset-0 w-full opacity-0 cursor-pointer z-20" />
                                        <input type="range" min={0} max={duration} step={0.01} value={seg.endTime} onChange={(e) => updateSegment(idx, { endTime: parseFloat(e.target.value) })} className="absolute inset-0 w-full opacity-0 cursor-pointer z-30" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {step === 'POST' && (
        <div className="w-full max-w-lg h-full flex flex-col p-6 animate-in slide-in-from-right duration-500 bg-zinc-950 overflow-y-auto no-scrollbar">
           <div className="flex-1 flex flex-col gap-10">
              <div className="flex flex-col gap-6 mt-16">
                 {/* Video Title Input */}
                 <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.2em] px-1">Video Title</label>
                    <div className="relative">
                       <TitleIcon size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600" />
                       <input 
                          type="text"
                          value={title}
                          onChange={(e) => setTitle(e.target.value)}
                          placeholder="Give your video a catchy title..."
                          className="w-full bg-zinc-900 border border-white/5 rounded-2xl py-4.5 pl-12 pr-4 text-white font-bold placeholder:text-zinc-700 outline-none focus:border-rose-500/40 transition-all"
                       />
                    </div>
                 </div>

                 <div className="flex gap-6">
                    <div className="flex-1 flex flex-col gap-2">
                        <label className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.2em] px-1">Caption & Thoughts</label>
                        <textarea 
                           value={caption} onChange={(e) => setCaption(e.target.value)}
                           placeholder="What's this video about?"
                           className="w-full bg-zinc-900 border border-white/5 rounded-2xl p-4 text-white outline-none resize-none text-base font-medium placeholder:text-zinc-800 h-32 focus:border-rose-500/40 transition-all"
                        />
                    </div>
                    {/* Custom Cover Upload Manager */}
                    <div 
                        onClick={() => coverInputRef.current?.click()}
                        className="w-28 h-40 bg-zinc-900 rounded-2xl overflow-hidden shrink-0 shadow-2xl border border-white/5 relative mt-6 cursor-pointer group"
                    >
                       <img src={coverUrl} className="w-full h-full object-cover group-hover:opacity-50 transition-opacity" />
                       <div className="absolute inset-0 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40">
                           <Plus size={20} className="text-white mb-1" />
                           <span className="text-[8px] font-black text-white uppercase text-center px-1">Change Photo</span>
                       </div>
                       <input type="file" ref={coverInputRef} onChange={handleCoverUpload} accept="image/*" className="hidden" />
                    </div>
                 </div>
              </div>

              <div className="space-y-6">
                 <div className="flex items-center justify-between text-zinc-500 border-b border-white/5 pb-3">
                    <span className="text-xs font-black uppercase tracking-[0.2em]">Add Tags</span>
                    <button onClick={handleGenerateCaption} disabled={isGenerating} className="bg-rose-500/10 text-rose-500 text-[10px] font-black px-4 py-1.5 rounded-full flex items-center gap-2 hover:bg-rose-500 hover:text-white transition-all uppercase">
                        {isGenerating ? <Loader2 size={12} className="animate-spin" /> : <Sparkles size={12} />} Smart Caption
                    </button>
                 </div>
                 <div className="flex flex-wrap gap-2.5">
                    {['#fyp', '#viral', '#tiktok', '#yola', '#foryou', '#trending'].map(t => (
                        <button key={t} onClick={() => setCaption(prev => prev.trim() + " " + t)} className="bg-zinc-900 hover:bg-zinc-800 border border-white/5 text-zinc-400 hover:text-white text-[11px] font-black px-5 py-2.5 rounded-2xl transition-all active:scale-95 uppercase tracking-widest">
                            {t}
                        </button>
                    ))}
                 </div>
              </div>
           </div>

           <div className="mt-10 flex gap-4 pb-12">
              <button 
                className="flex-1 bg-zinc-900 hover:bg-zinc-800 text-zinc-400 font-black py-5 rounded-3xl flex items-center justify-center gap-2 transition-all border border-white/5 uppercase tracking-widest text-xs"
                onClick={() => setShowSaveDraftModal(true)}
              >
                 <Save size={16} /> SAVE DRAFT
              </button>
              <button 
                onClick={handleSubmit}
                className="flex-[2] bg-rose-500 hover:bg-rose-600 text-white font-black py-5 rounded-3xl flex items-center justify-center gap-3 shadow-2xl transition-all active:scale-[0.98] uppercase tracking-[0.2em] text-sm"
              >
                 Post to Feed
              </button>
           </div>
        </div>
      )}

      {/* Save Draft Modal */}
      {showSaveDraftModal && (
        <div className="absolute inset-0 z-[120] flex items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in">
           <div className="bg-zinc-900 p-8 rounded-3xl w-full max-w-sm border border-white/10 shadow-2xl">
              <h3 className="text-xl font-black text-white mb-6 uppercase tracking-widest text-center">Name Your Draft</h3>
              <input 
                autoFocus
                type="text" 
                value={draftName} 
                onChange={(e) => setDraftName(e.target.value)}
                placeholder="My Awesome Video..."
                className="w-full bg-zinc-800 border border-white/5 rounded-2xl p-4 text-white outline-none mb-6 focus:border-rose-500/50"
              />
              <div className="flex gap-3">
                 <button onClick={() => setShowSaveDraftModal(false)} className="flex-1 bg-zinc-800 text-zinc-400 py-3 rounded-xl font-bold uppercase text-xs">Cancel</button>
                 <button 
                   onClick={handleSaveDraft}
                   disabled={!draftName.trim() || isSavingDraft}
                   className="flex-1 bg-rose-500 text-white py-3 rounded-xl font-bold uppercase text-xs flex items-center justify-center gap-2 disabled:opacity-50"
                 >
                   {isSavingDraft && <Loader2 size={14} className="animate-spin" />} Save
                 </button>
              </div>
           </div>
        </div>
      )}

      <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="video/*" className="hidden" />
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
}
