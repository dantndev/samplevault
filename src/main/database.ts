import Datastore from 'nedb-promises';
import path from 'path';
import { app } from 'electron';

const userDataPath = app.getPath('userData');
const dbPath = path.join(userDataPath, 'samples.db');

const samplesStore = Datastore.create({ filename: dbPath, autoload: true });

export const db = {
  async addSamples(samples: any[], libraryName: string, rootPath: string) {
    // Add library metadata to samples
    const enriched = samples.map(s => ({
      ...s,
      library: libraryName,
      rootPath: rootPath,
      dateAdded: new Date()
    }));
    
    // Batch insert? NeDB doesn't do batch strictly like SQL, but promises handle it.
    // Insert one by one or all? insert can take array.
    const result = await samplesStore.insert(enriched);
    return Array.isArray(result) ? result.length : 1;
  },

  async getSamples(filters: any = {}) {
    let query: any = {};
    
    if (filters.search) {
      const regex = new RegExp(filters.search, 'i');
      query.name = regex;
    }

    if (filters.favorite) {
        query.favorite = true;
    }

    if (filters.library) {
        query.library = filters.library;
    }
    
    if (filters.type && filters.type !== 'All') {
      query.type = filters.type; // e.g. 'kick', 'snare'
    }
    
    if (filters.key) {
      query.key = filters.key;
    }

    if (filters.bpm) {
        query.bpm = filters.bpm;
    }

    return await samplesStore.find(query).sort({ dateAdded: -1 }).limit(100);
  },

  async toggleFavorite(id: string) {
    const sample: any = await samplesStore.findOne({ _id: id });
    if (sample) {
      const newStatus = !sample.favorite;
      await samplesStore.update({ _id: id }, { $set: { favorite: newStatus } });
      return newStatus;
    }
    return false;
  },

  async getLibraries() {
    // NeDB doesn't have distinct(), so we fetch all and filter manually (efficient enough for local db < 100k items, otherwise need better DB)
    const samples: any[] = await samplesStore.find({}); // Projection not fully supported in promises wrapper? 
    const libraries = new Set(samples.map(s => s.library));
    return Array.from(libraries).sort();
  }
};
