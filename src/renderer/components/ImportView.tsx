import React, { useState } from 'react';
import { ViewState } from '../App';

interface ImportViewProps {
  onViewChange: (view: ViewState) => void;
}

export default function ImportView({ onViewChange }: ImportViewProps) {
  const [libraryName, setLibraryName] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [status, setStatus] = useState('');

  const handleSelectFolder = async () => {
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    const path = await window.electron.selectFolder();
    if (path) {
        startImport(path);
    }
  };

  const startImport = async (folderPath: string) => {
    if (!libraryName) {
        // Default to folder name if not provided? 
        // For now let's just use "New Library" or require it.
        // Or extract from path.
    }
    const finalLibName = libraryName || folderPath.split(/[/\\]/).pop() || 'New Library';
    
    setIsScanning(true);
    setStatus('Scanning...');
    
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    const result = await window.electron.scanFolder(folderPath, finalLibName);
    
    setIsScanning(false);
    if (result.success) {
        setStatus(`Imported ${result.count} samples!`);
        setTimeout(() => onViewChange('browser'), 1500);
    } else {
        setStatus(`Error: ${result.error}`);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        // Electron drag-drop often gives the file object with 'path' property
        // But browser API doesn't standardly expose full path for security.
        // In Electron renderer, File object has 'path' property.
        const file = e.dataTransfer.files[0];
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore
        const path = file.path;
        
        if (path) {
            startImport(path); // Verify if it's a directory? The scanner handles it recursively, if it's a file it might fail or just scan that file.
        }
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
  };

  return (
    <div className="view-section flex flex-col h-full items-center justify-center p-8 animate-fade-in">
      <div className="max-w-3xl w-full flex flex-col gap-8">
        
        {/* Header Text */}
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-semibold text-white tracking-tight">Add New Library</h1>
          <p className="text-text-muted text-base">Drag a folder to import automatically or configure manually.</p>
        </div>

        {/* Main Card */}
        <div className="bg-bg-card border border-border-subtle rounded-2xl p-1 shadow-2xl">
          <div className="bg-bg-main/50 rounded-xl p-8 flex flex-col gap-6">
            
            {/* Configuration Form */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Library Name */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-text-muted uppercase tracking-wider">Library Name</label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="e.g. Vengeance Essentials Vol. 3"
                    value={libraryName}
                    onChange={(e) => setLibraryName(e.target.value)}
                    className="w-full bg-bg-hover/50 border border-border-light text-text-main rounded-lg px-4 py-3 focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent placeholder:text-text-dim transition-all"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-text-dim material-symbols-rounded icon-sm">library_music</span>
                </div>
              </div>
              
              {/* Tags */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-text-muted uppercase tracking-wider">Default Tags (Optional)</label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="e.g. Trap, Dark, 2024"
                    className="w-full bg-bg-hover/50 border border-border-light text-text-main rounded-lg px-4 py-3 focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent placeholder:text-text-dim transition-all"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-text-dim material-symbols-rounded icon-sm">label</span>
                </div>
              </div>
            </div>

            {/* Import Strategy Switch */}
            <div className="flex items-center gap-4 p-4 bg-accent/5 border border-accent/20 rounded-lg">
              <div className="flex items-center justify-center w-10 h-10 rounded-full bg-accent/10 text-accent">
                <span className="material-symbols-rounded">auto_awesome</span>
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-medium text-white">Smart Auto-Detect</h3>
                <p className="text-xs text-text-muted mt-0.5">We'll automatically detect Kicks, Snares, Loops, BPM, and Keys from filenames and metadata.</p>
              </div>
              <div className="w-11 h-6 bg-accent rounded-full relative cursor-pointer opacity-90 hover:opacity-100 transition-opacity">
                <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full shadow-sm"></div>
              </div>
            </div>

            {/* DROP ZONE */}
            <div 
                className="dropzone-container relative group cursor-pointer"
                onClick={handleSelectFolder}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
            >
              <div className="absolute inset-0 dropzone-border rounded-xl pointer-events-none"></div>
              <div className="relative bg-bg-hover/20 hover:bg-bg-hover/40 rounded-xl h-64 flex flex-col items-center justify-center transition-colors">
                 {isScanning ? (
                     <div className="flex flex-col items-center gap-4">
                         <div className="w-12 h-12 border-4 border-accent border-t-transparent rounded-full animate-spin"></div>
                         <p className="text-white font-medium animate-pulse">{status}</p>
                     </div>
                 ) : (
                    <>
                        <div className="w-20 h-20 rounded-full bg-bg-panel border border-border-light flex items-center justify-center mb-4 group-hover:scale-110 group-hover:border-accent group-hover:shadow-[0_0_20px_rgba(99,102,241,0.2)] transition-all duration-300">
                        <span className="material-symbols-rounded text-5xl text-text-dim group-hover:text-accent transition-colors">folder_open</span>
                        </div>
                        <h3 className="text-lg font-medium text-white mb-1">Drag library folder here</h3>
                        <p className="text-sm text-text-dim">or click to browse local files</p>
                        
                        <div className="mt-6 flex gap-3 opacity-50 text-xs text-text-dim">
                            <span className="flex items-center gap-1"><span className="material-symbols-rounded icon-sm">audio_file</span> WAV</span>
                            <span className="flex items-center gap-1"><span className="material-symbols-rounded icon-sm">audio_file</span> MP3</span>
                            <span className="flex items-center gap-1"><span className="material-symbols-rounded icon-sm">audio_file</span> AIFF</span>
                        </div>
                    </>
                 )}
              </div>
            </div>
            
            {status && !isScanning && (
                <div className={`text-center font-medium ${status.includes('Error') ? 'text-red-500' : 'text-green-500'}`}>
                    {status}
                </div>
            )}

          </div>
          
          {/* Bottom Action (Cancel) */}
          <div className="px-8 pb-6 flex justify-end">
             <button onClick={() => onViewChange('browser')} className="text-sm text-text-dim hover:text-text-main transition-colors px-4 py-2">Cancel</button>
          </div>
        </div>
      </div>
    </div>
  );
}
