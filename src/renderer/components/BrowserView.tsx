import React, { useState, useEffect } from 'react';
import { usePlayer } from '../context/PlayerContext';

interface BrowserViewProps {
    initialFilters?: any;
}

export default function BrowserView({ initialFilters = {} }: BrowserViewProps) {
  const [samples, setSamples] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [bpm, setBpm] = useState<string>('');
  const [key, setKey] = useState<string>('');
  const [type, setType] = useState<string>(initialFilters.type || '');
  const { playSample, currentSample, isPlaying, pauseSample } = usePlayer();

  // Reset local state when initialFilters change (e.g. sidebar click)
  useEffect(() => {
      setType(initialFilters.type || '');
      setSearch('');
      setBpm('');
      setKey('');
  }, [initialFilters]);

  useEffect(() => {
    loadSamples();
  }, [search, bpm, key, type, initialFilters]); 

  async function loadSamples() {
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    if (window.electron) {
      const filters: any = { ...initialFilters, search };
      if (bpm) filters.bpm = parseInt(bpm);
      if (key) filters.key = key;
      if (type) filters.type = type;

      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore
      const results = await window.electron.getSamples(filters);
      setSamples(results);
    }
  }
  
  const toggleFavorite = async (e: React.MouseEvent, sample: any) => {
      e.stopPropagation();
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore
      const newStatus = await window.electron.toggleFavorite(sample._id);
      // Optimistic update or reload? Reload is safer for consistency
      loadSamples(); 
  };

  const handleRowClick = (sample: any) => {
    if (currentSample?._id === sample._id) {
        if (isPlaying) pauseSample();
        else playSample(sample);
    } else {
        playSample(sample);
    }
  };

  const startDrag = (e: React.DragEvent, sample: any) => {
    e.preventDefault();
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    if (window.electron) {
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore
        window.electron.startDrag(sample.path);
    }
  };

  return (
    <div className="view-section flex flex-col h-full">
      {/* Top Bar */}
      <header className="h-14 border-b border-border-subtle flex items-center justify-between px-5 gap-4 bg-bg-main/95 backdrop-blur z-10 flex-shrink-0">
        {/* Search */}
        <div className="relative flex-1 max-w-xl">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-dim">
            <span className="material-symbols-rounded icon-sm">search</span>
          </span>
          <input
            type="text"
            placeholder="Search for kicks, snares, loops..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-bg-sidebar border border-border-subtle text-sm text-text-main rounded-md pl-9 pr-4 py-1.5 focus:outline-none focus:border-border-light focus:ring-1 focus:ring-border-light placeholder:text-text-dim transition-all shadow-sm"
          />
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2">
            <select 
                value={type} 
                onChange={(e) => setType(e.target.value)}
                className="flex items-center gap-2 px-3 py-1.5 bg-bg-sidebar border border-border-subtle rounded text-xs font-medium text-text-muted hover:text-text-main hover:border-border-light transition-colors appearance-none focus:outline-none"
            >
                <option value="">Type (All)</option>
                <option value="Kick">Kick</option>
                <option value="Snare">Snare</option>
                <option value="HiHat">HiHat</option>
                <option value="Loop">Loop</option>
                <option value="Bass">Bass</option>
            </select>
            
            <select 
                value={key} 
                onChange={(e) => setKey(e.target.value)}
                className="flex items-center gap-2 px-3 py-1.5 bg-bg-sidebar border border-border-subtle rounded text-xs font-medium text-text-muted hover:text-text-main hover:border-border-light transition-colors appearance-none focus:outline-none"
            >
                <option value="">Key (All)</option>
                <option value="C">C</option>
                <option value="C#">C#</option>
                <option value="D">D</option>
                <option value="D#">D#</option>
                <option value="E">E</option>
                <option value="F">F</option>
                <option value="F#">F#</option>
                <option value="G">G</option>
                <option value="G#">G#</option>
                <option value="A">A</option>
                <option value="A#">A#</option>
                <option value="B">B</option>
            </select>

            <div className="w-px h-5 bg-border-subtle mx-1"></div>
            <div className="flex items-center gap-2 px-2 py-1 bg-bg-sidebar border border-border-subtle rounded hover:border-border-light transition-colors cursor-text group focus-within:border-accent/50 focus-within:ring-1 focus-within:ring-accent/50">
                <span className="text-xs text-text-dim font-mono select-none group-focus-within:text-accent">BPM</span>
                <input 
                    type="number" 
                    placeholder="BPM" 
                    value={bpm}
                    onChange={(e) => setBpm(e.target.value)}
                    className="w-12 bg-transparent text-xs text-text-main font-mono focus:outline-none text-right placeholder:text-text-dim/50 appearance-none" 
                    min="0" max="999" 
                />
            </div>
        </div>
      </header>

      {/* Sample List */}
      <div className="flex-1 overflow-y-auto pb-20">
        <div className="sticky top-0 z-10 bg-bg-main border-b border-border-subtle text-[11px] font-semibold tracking-wide text-text-dim flex items-center px-4 py-2 uppercase">
          <div className="w-10"></div> <div className="w-10"></div>
          <div className="w-56 pl-2">Sample Name</div> <div className="flex-1 pl-4">Waveform</div>
          <div className="w-24 text-center hidden xl:block">Time</div> <div className="w-16 text-center">Key</div>
          <div className="w-10 text-center"></div> <div className="w-16 text-center">BPM</div> <div className="w-10"></div>
        </div>

        <div className="space-y-[1px]">
          {samples.map((sample) => (
            <div
              key={sample._id}
              className={`sample-row group flex items-center px-4 h-14 border-l-2 transition-colors cursor-pointer select-none ${
                currentSample?._id === sample._id ? 'bg-bg-hover border-accent' : 'bg-bg-hover/40 border-transparent hover:bg-bg-hover hover:border-border-active'
              }`}
              onClick={() => handleRowClick(sample)}
            >
              <div className="w-10 flex-shrink-0 flex justify-center">
                <div className="w-8 h-8 rounded bg-[#1e1e24] flex items-center justify-center text-text-muted border border-white/5">
                  <span className={`material-symbols-rounded icon-sm ${currentSample?._id === sample._id ? 'text-accent' : ''}`}>graphic_eq</span>
                </div>
              </div>
              <div className="w-10 flex-shrink-0 flex justify-center">
                 <button className={`w-8 h-8 rounded-full flex items-center justify-center shadow-lg transition-colors ${
                    currentSample?._id === sample._id && isPlaying ? 'bg-accent text-white' : 'bg-transparent text-text-muted group-hover:bg-white group-hover:text-black'
                 }`}>
                  <span className="material-symbols-rounded icon-md">
                    {currentSample?._id === sample._id && isPlaying ? 'pause' : 'play_arrow'}
                  </span>
                </button>
              </div>
              <div className="w-56 flex-shrink-0 pl-2 pr-4 overflow-hidden">
                <div className={`text-sm font-medium truncate ${currentSample?._id === sample._id ? 'text-accent' : 'text-white'}`}>{sample.name}</div>
                <div className="text-[11px] text-text-dim truncate">{sample.library}</div>
              </div>
              
              {/* Fake Waveform for List View (In a real app, render small canvas) */}
              <div className="flex-1 h-full relative group/wave flex items-center pl-2 pr-6">
                <div className="relative w-full h-6 flex items-center opacity-30">
                    <div className="w-full h-px bg-white/20"></div>
                    {/* Placeholder bars */}
                     <div className="absolute inset-0 flex items-center gap-[3px] opacity-20">
                         {Array.from({length: 30}).map((_, i) => (
                             <div key={i} className="w-1 bg-white rounded-sm" style={{ height: `${Math.random() * 80 + 20}%`}}></div>
                         ))}
                    </div>
                </div>
              </div>

              <div className="w-24 text-center text-xs text-text-dim hidden xl:block">{formatTime(sample.duration)}</div>
              <div className="w-16 text-center text-xs font-medium text-text-muted">{sample.key || '-'}</div>
              <div className="w-10 flex justify-center">
                <button 
                    className={`transition-colors ${sample.favorite ? 'text-accent' : 'text-text-dim hover:text-white'}`}
                    onClick={(e) => toggleFavorite(e, sample)}
                >
                  <span className={`material-symbols-rounded icon-sm ${sample.favorite ? 'filled' : ''}`}>favorite</span>
                </button>
              </div>
              <div className="w-16 text-center text-xs text-text-dim">{sample.bpm || '-'}</div>
              <div className="w-10 flex justify-center text-text-dim hover:text-text-main cursor-grab" draggable onDragStart={(e) => startDrag(e, sample)}>
                <span className="material-symbols-rounded icon-sm">drag_indicator</span>
              </div>
            </div>
          ))}

          {samples.length === 0 && (
            <div className="p-8 text-center text-text-muted">
                No samples found. Try importing a folder!
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function formatTime(seconds: number) {
    if (!seconds) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}
