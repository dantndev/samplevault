import React, { useRef, useEffect } from 'react';
import { usePlayer } from '../context/PlayerContext';
import WaveSurfer from 'wavesurfer.js';

export default function PlayerBar() {
  const { currentSample, isPlaying, togglePlay, volume, setVolume } = usePlayer();
  const waveformRef = useRef<HTMLDivElement>(null);
  const wavesurfer = useRef<WaveSurfer | null>(null);

  // Initialize WaveSurfer
  useEffect(() => {
    if (waveformRef.current) {
      wavesurfer.current = WaveSurfer.create({
        container: waveformRef.current,
        waveColor: '#6366f1',
        progressColor: '#a5b4fc', // lighter indigo
        cursorColor: '#ffffff',
        barWidth: 2,
        barGap: 1,
        barRadius: 2,
        height: 30,
        normalize: true,
        backend: 'WebAudio',
      });

      // We handle playback in context usually, but here we can sync or let wavesurfer handle it.
      // To keep it simple, let's try to let the context drive the audio via an Audio element, 
      // OR let wavesurfer handle the playback. 
      // The requirement says "reproducir instantáneamente". Wavesurfer is good for this.
      // But we need to coordinate with the global state.
      // For this implementation, I will let the PlayerContext manage the audio source (maybe using wavesurfer itself or a separate audio element).
      // If I use wavesurfer solely, I need to expose it to the context or control it via props.
      
      // Actually, refactoring: PlayerContext should probably hold the reference or logic.
      // But since WaveSurfer is a UI component, it's tricky.
      // Let's make PlayerBar THE player controller.
    }
    
    return () => {
      wavesurfer.current?.destroy();
    };
  }, []);

  // Load sample when it changes
  useEffect(() => {
    if (currentSample && wavesurfer.current) {
        // "file://" protocol is needed if not handled by custom protocol
        const url = `file://${currentSample.path}`;
        wavesurfer.current.load(url);
        wavesurfer.current.once('ready', () => {
            if (isPlaying) wavesurfer.current?.play();
        });
        wavesurfer.current.on('finish', () => {
            // handle finish
        });
    }
  }, [currentSample]);

  // Sync play state
  useEffect(() => {
      if (!wavesurfer.current) return;
      if (isPlaying) {
          wavesurfer.current.play();
      } else {
          wavesurfer.current.pause();
      }
  }, [isPlaying]);
  
  // Sync Volume
  useEffect(() => {
      if(wavesurfer.current) {
          wavesurfer.current.setVolume(volume);
      }
  }, [volume]);
  
  const startDrag = (e: React.DragEvent) => {
    e.preventDefault();
    if (currentSample) {
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore
        if (window.electron) {
            // eslint-disable-next-line @typescript-eslint/ban-ts-comment
            // @ts-ignore
            window.electron.startDrag(currentSample.path);
        }
    }
  };

  return (
    <div className="absolute bottom-0 left-0 right-0 h-16 glass-footer border-t border-border-subtle flex items-center px-5 justify-between z-30 shadow-[0_-5px_20px_rgba(0,0,0,0.5)]">
      {/* Left: Info */}
      <div className="flex items-center gap-4 w-1/4">
        <div className="w-10 h-10 rounded bg-[#1e1e24] border border-border-subtle flex items-center justify-center relative overflow-hidden group">
          <span className="material-symbols-rounded icon-sm text-accent">graphic_eq</span>
          {/* Cover Art placeholder */}
        </div>
        <div className="flex flex-col overflow-hidden">
          <span className="text-sm font-medium text-white truncate">{currentSample ? currentSample.name : 'Select a sample'}</span>
          <span className="text-xs text-text-dim truncate hover:text-text-muted cursor-pointer">{currentSample ? currentSample.library : ''}</span>
        </div>
        <button className="text-accent hover:text-accent-dim transition-colors ml-2">
          <span className="material-symbols-rounded icon-sm filled">favorite</span>
        </button>
      </div>

      {/* Center: Controls */}
      <div className="flex flex-col items-center gap-1 flex-1 max-w-lg">
        <div className="flex items-center gap-6 z-10">
          <button className="text-text-dim hover:text-white transition-colors"><span className="material-symbols-rounded icon-md">skip_previous</span></button>
          <button 
            className="w-9 h-9 rounded-full bg-white text-black flex items-center justify-center hover:scale-105 transition-transform shadow-lg shadow-white/10"
            onClick={togglePlay}
          >
            <span className="material-symbols-rounded icon-md">{isPlaying ? 'pause' : 'play_arrow'}</span>
          </button>
          <button className="text-text-dim hover:text-white transition-colors"><span className="material-symbols-rounded icon-md">skip_next</span></button>
          <button className="text-accent hover:text-white transition-colors"><span className="material-symbols-rounded icon-sm">repeat</span></button>
        </div>
      </div>

      {/* Right: Volume/Actions */}
      <div className="flex items-center justify-end gap-4 w-1/4">
        <div className="flex items-center gap-2 group">
          <button className="text-text-dim group-hover:text-white transition-colors"><span className="material-symbols-rounded icon-sm">volume_up</span></button>
          {/* Simple Volume Slider */}
          <input 
            type="range" 
            min="0" max="1" step="0.01" 
            value={volume} 
            onChange={(e) => setVolume(parseFloat(e.target.value))}
            className="w-20 h-1 bg-border-subtle rounded-full cursor-pointer"
          />
        </div>
        <div className="w-px h-6 bg-border-subtle mx-2"></div>
        <div 
            className="group flex items-center justify-center p-2 rounded-md hover:bg-white/10 cursor-grab active:cursor-grabbing transition-colors" 
            title="Drag to DAW"
            draggable
            onDragStart={startDrag}
        >
          <span className="material-symbols-rounded icon-md text-text-dim group-hover:text-white">drag_indicator</span>
        </div>
      </div>
      
      {/* Waveform container - Absolute Overlay */}
      <div className="absolute top-0 left-0 w-full h-full opacity-30 pointer-events-none z-0" style={{ maskImage: 'linear-gradient(to right, transparent, black 20%, black 80%, transparent)' }}>
         {/* We can put a visualizer here or just use the seek bar style from the design */}
      </div>
      
       {/* Seek bar (Waveform) */}
       <div className="absolute top-0 left-0 w-full h-[30px] opacity-20 pointer-events-none" ref={waveformRef}></div>

    </div>
  );
}
