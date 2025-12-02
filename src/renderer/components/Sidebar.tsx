import { useState, useEffect } from 'react';
import { ViewState } from '../App';
import { useAuth } from '../context/AuthContext';

interface SidebarProps {
  currentView: ViewState;
  onViewChange: (view: ViewState, filters?: any) => void;
  currentFilters: any;
}

export default function Sidebar({ currentView, onViewChange, currentFilters }: SidebarProps) {
  const { logout, user } = useAuth();
  const [libraries, setLibraries] = useState<string[]>([]);
  const [showLibraries, setShowLibraries] = useState(false);

  useEffect(() => {
    // Load libraries for the Folder view
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    if(window.electron) window.electron.getLibraries().then(setLibraries);
  }, [currentView]); // Reload when view changes (after import)

  const isBrowser = currentView === 'browser';
  const isFavorites = isBrowser && currentFilters.favorite === true;
  const isAll = isBrowser && Object.keys(currentFilters).length === 0;

  return (
    <aside className="w-60 flex-shrink-0 flex flex-col border-r border-border-subtle bg-bg-sidebar z-20">
      {/* Logo */}
      <div className="h-14 flex items-center px-5 gap-3 border-b border-border-subtle drag-region" style={{ WebkitAppRegion: 'drag' } as any}>
        <div className="w-6 h-6 rounded bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-[0_0_15px_rgba(99,102,241,0.3)]">
          <span className="material-symbols-rounded text-white" style={{ fontSize: '16px' }}>graphic_eq</span>
        </div>
        <span className="font-semibold tracking-tight text-white">SampleVault</span>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-6">
        <div className="space-y-0.5">
          <a
            href="#"
            onClick={() => onViewChange('browser', {})}
            className={`flex items-center gap-3 px-3 py-2 font-medium rounded-md transition-all nav-item ${
              isAll ? 'bg-accent/10 text-accent' : 'text-text-muted hover:text-text-main hover:bg-bg-hover'
            }`}
          >
            <span className="material-symbols-rounded icon-sm">grid_view</span>
            All Samples
          </a>
          <a 
            href="#" 
            onClick={() => onViewChange('browser', { favorite: true })}
            className={`flex items-center gap-3 px-3 py-2 font-medium rounded-md transition-all nav-item ${
                isFavorites ? 'bg-accent/10 text-accent' : 'text-text-muted hover:text-text-main hover:bg-bg-hover'
            }`}
          >
            <span className="material-symbols-rounded icon-sm">favorite</span>
            Favorites
          </a>
          
          <div className="pt-2">
             <div 
                className="flex items-center justify-between px-3 py-2 text-text-muted hover:text-text-main hover:bg-bg-hover rounded-md transition-all cursor-pointer select-none"
                onClick={() => setShowLibraries(!showLibraries)}
             >
                <div className="flex items-center gap-3">
                    <span className="material-symbols-rounded icon-sm">folder_open</span>
                    Imported Libraries
                </div>
                <span className={`material-symbols-rounded icon-sm transition-transform ${showLibraries ? 'rotate-90' : ''}`}>chevron_right</span>
             </div>
             
             {showLibraries && (
                 <div className="pl-4 mt-1 space-y-0.5">
                     {libraries.map(lib => (
                         <a 
                            key={lib} 
                            href="#" 
                            onClick={() => onViewChange('browser', { library: lib })}
                            className={`flex items-center gap-2 px-3 py-1.5 text-xs rounded-md truncate ${
                                currentFilters.library === lib ? 'text-accent bg-accent/5' : 'text-text-dim hover:text-text-main'
                            }`}
                         >
                             <span className="material-symbols-rounded" style={{ fontSize: '14px' }}>library_music</span>
                             {lib}
                         </a>
                     ))}
                     {libraries.length === 0 && (
                         <div className="px-3 py-2 text-xs text-text-dim italic">No libraries yet.</div>
                     )}
                 </div>
             )}
          </div>
        </div>

        <div>
          <h3 className="px-3 text-[10px] font-bold uppercase tracking-wider text-text-dim mb-2">Categories</h3>
          <div className="space-y-0.5">
            {[
                { label: 'Kicks', type: 'Kick', icon: 'circle' },
                { label: 'Snares', type: 'Snare', icon: 'hexagon' },
                { label: 'Loops', type: 'Loop', icon: 'sync' },
                { label: 'Vocals', type: 'Vocal', icon: 'mic' }
            ].map((item) => (
              <a 
                key={item.label} 
                href="#" 
                onClick={() => onViewChange('browser', { type: item.type })}
                className={`flex items-center gap-3 px-3 py-1.5 rounded-md ${
                    currentFilters.type === item.type ? 'text-accent bg-accent/5' : 'text-text-muted hover:text-text-main hover:bg-bg-hover'
                }`}
              >
                <span className="material-symbols-rounded icon-sm text-text-dim">
                  {item.icon}
                </span>
                {item.label}
              </a>
            ))}
          </div>
        </div>

        {/* ADD SAMPLES BUTTON */}
        <div className="pt-2 px-1">
          <button
            onClick={() => onViewChange('import')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md border border-dashed transition-all group nav-item ${
              currentView === 'import'
                ? 'border-accent bg-accent/5 text-accent'
                : 'border-border-light hover:border-accent hover:bg-accent/5 text-text-muted hover:text-white'
            }`}
            title="Drag & Drop Folder to Import"
          >
            <div className={`w-5 h-5 rounded-full flex items-center justify-center transition-colors ${
                currentView === 'import' ? 'bg-accent text-white' : 'bg-border-subtle group-hover:bg-accent'
            }`}>
              <span className={`material-symbols-rounded text-xs ${currentView === 'import' ? 'text-white' : 'text-text-dim group-hover:text-white'}`}>add</span>
            </div>
            <span className="font-medium">Add Samples</span>
          </button>
        </div>
      </nav>

      {/* Sidebar Footer */}
      <div className="p-4 border-t border-border-subtle">
        <div className="flex items-center gap-3 opacity-60 hover:opacity-100 transition-opacity cursor-pointer" onClick={logout} title="Click to Logout">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-gray-700 to-gray-600 border border-white/10 flex items-center justify-center text-[10px] font-bold">
              {user?.username?.substring(0,2).toUpperCase() || 'SV'}
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-medium">{user?.username || 'My Account'}</span>
            <span className="text-[10px] text-accent">Sign Out</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
