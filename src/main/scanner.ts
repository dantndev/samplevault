import fs from 'fs/promises';
import path from 'path';
import * as mm from 'music-metadata';
import { v4 as uuidv4 } from 'uuid';

const AUDIO_EXTENSIONS = ['.wav', '.mp3', '.aiff', '.flac', '.ogg', '.m4a'];

// Simple heuristics for classification
function classifySample(filename: string): string {
  const lower = filename.toLowerCase();
  if (lower.includes('kick')) return 'Kick';
  if (lower.includes('snare')) return 'Snare';
  if (lower.includes('hat') || lower.includes('hh')) return 'HiHat';
  if (lower.includes('clap')) return 'Clap';
  if (lower.includes('bass')) return 'Bass';
  if (lower.includes('perc')) return 'Percussion';
  if (lower.includes('loop')) return 'Loop';
  if (lower.includes('fx') || lower.includes('riser') || lower.includes('impact')) return 'FX';
  if (lower.includes('vocal') || lower.includes('vox')) return 'Vocal';
  return 'Other';
}

export async function scanDirectory(dir: string): Promise<any[]> {
  const samples: any[] = [];
  
  async function traverse(currentDir: string) {
    const entries = await fs.readdir(currentDir, { withFileTypes: true });
    
    for (const entry of entries) {
      const fullPath = path.join(currentDir, entry.name);
      
      if (entry.isDirectory()) {
        await traverse(fullPath);
      } else if (entry.isFile()) {
        const ext = path.extname(entry.name).toLowerCase();
        if (AUDIO_EXTENSIONS.includes(ext)) {
            try {
                const metadata = await mm.parseFile(fullPath);
                const type = classifySample(entry.name);
                
                samples.push({
                    _id: uuidv4(),
                    path: fullPath,
                    name: entry.name,
                    size: (await fs.stat(fullPath)).size,
                    duration: metadata.format.duration || 0,
                    sampleRate: metadata.format.sampleRate,
                    bitrate: metadata.format.bitrate,
                    bpm: metadata.common.bpm || detectBpmFromFilename(entry.name) || null,
                    key: metadata.common.key || detectKeyFromFilename(entry.name) || null,
                    type: type,
                    format: ext.substring(1).toUpperCase()
                });
            } catch (err) {
                console.warn(`Failed to parse ${fullPath}`, err);
            }
        }
      }
    }
  }
  
  await traverse(dir);
  return samples;
}

function detectBpmFromFilename(filename: string): number | null {
    // Look for numbers between 60 and 200 likely
    const match = filename.match(/(\d{2,3})\s*bpm/i) || filename.match(/(\d{2,3})/);
    if (match) {
        const val = parseInt(match[1]);
        if (val >= 60 && val <= 200) return val;
    }
    return null;
}

function detectKeyFromFilename(filename: string): string | null {
    // Simple regex for keys like Cm, C#m, Am, etc.
    // This is tricky without a good library, but basic heuristic:
    const keys = ['C', 'C#', 'Db', 'D', 'D#', 'Eb', 'E', 'F', 'F#', 'Gb', 'G', 'G#', 'Ab', 'A', 'A#', 'Bb', 'B'];
    const scales = ['m', 'min', 'maj', ''];
    
    // Attempt to find things like "C#m" or "Fmin" surrounded by separators
    const parts = filename.split(/[\s\-_.]+/);
    for (const part of parts) {
        for (const key of keys) {
            if (part.startsWith(key)) {
                const suffix = part.substring(key.length);
                if (scales.includes(suffix) || suffix === '') {
                    // check if it's just a random letter
                    if (part.length <= 4) return part; 
                }
            }
        }
    }
    return null;
}
