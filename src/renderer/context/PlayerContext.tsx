import { createContext, useContext, useState, ReactNode } from 'react';

interface PlayerContextType {
  currentSample: any | null;
  isPlaying: boolean;
  volume: number;
  currentTime: number;
  duration: number;
  playSample: (sample: any) => void;
  pauseSample: () => void;
  togglePlay: () => void;
  setVolume: (vol: number) => void;
}

const PlayerContext = createContext<PlayerContextType | undefined>(undefined);

export function PlayerProvider({ children }: { children: ReactNode }) {
  const [currentSample, setCurrentSample] = useState<any | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.8);
  const [currentTime] = useState(0);
  const [duration] = useState(0);

  const playSample = (sample: any) => {
    if (currentSample?._id !== sample._id) {
        setCurrentSample(sample);
    }
    setIsPlaying(true);
  };

  const pauseSample = () => {
    setIsPlaying(false);
  };

  const togglePlay = () => {
    if (currentSample) {
        setIsPlaying(!isPlaying);
    }
  };

  return (
    <PlayerContext.Provider value={{
      currentSample,
      isPlaying,
      volume,
      currentTime,
      duration,
      playSample,
      pauseSample,
      togglePlay,
      setVolume
    }}>
      {children}
    </PlayerContext.Provider>
  );
}

export function usePlayer() {
  const context = useContext(PlayerContext);
  if (context === undefined) {
    throw new Error('usePlayer must be used within a PlayerProvider');
  }
  return context;
}
