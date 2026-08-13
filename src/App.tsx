import { useState } from 'react';
import { getDefaultSpecies, getAllSpecies } from './data/species';
import { GeneticsPredictor } from './components/genetics/GeneticsPredictor';
import { SpawnTracker } from './components/spawn/SpawnTracker';
import { useLocalStorage } from './hooks/useLocalStorage';
import { useReminders } from './hooks/useReminders';
import type { SpawnRecord } from './types/genetics';
import './App.css';

type Tab = 'genetics' | 'spawn';

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('genetics');
  const [speciesId, setSpeciesId] = useState(getDefaultSpecies().id);
  const [spawns, setSpawns] = useLocalStorage<SpawnRecord[]>('fish-hub-spawns', []);
  const [remindersEnabled, setRemindersEnabled] = useLocalStorage('fish-hub-reminders', false);

  const allSpecies = getAllSpecies();
  const species = allSpecies.find((s) => s.id === speciesId) ?? getDefaultSpecies();

  const { requestPermission } = useReminders(spawns, remindersEnabled);

  return (
    <div className="app">
      <nav className="top-nav">
        <div className="brand">
          <span className="brand-icon">🧬</span>
          <div>
            <h1>Fish Genetics Hub</h1>
            <p>Betta breeding tools — scalable for more species</p>
          </div>
        </div>

        <div className="nav-controls">
          <select
            className="species-select"
            value={speciesId}
            onChange={(e) => setSpeciesId(e.target.value)}
            aria-label="Select species"
          >
            {allSpecies.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.scientificName})
              </option>
            ))}
          </select>

          <div className="tab-bar">
            <button
              type="button"
              className={`tab ${activeTab === 'genetics' ? 'active' : ''}`}
              onClick={() => setActiveTab('genetics')}
            >
              Genetics Predictor
            </button>
            <button
              type="button"
              className={`tab ${activeTab === 'spawn' ? 'active' : ''}`}
              onClick={() => setActiveTab('spawn')}
            >
              Spawn Tracker
              {spawns.length > 0 && <span className="tab-badge">{spawns.length}</span>}
            </button>
          </div>
        </div>
      </nav>

      <main className="main-content">
        {activeTab === 'genetics' && <GeneticsPredictor species={species} />}
        {activeTab === 'spawn' && (
          <SpawnTracker
            species={species}
            spawns={spawns}
            onSpawnsChange={setSpawns}
            remindersEnabled={remindersEnabled}
            onRemindersEnabledChange={setRemindersEnabled}
            onRequestNotificationPermission={requestPermission}
          />
        )}
      </main>

      <footer className="app-footer">
        <p>
          Mendelian estimates only — real betta color involves polygenic effects, marble jumping genes,
          and line-specific modifiers. Always prioritize fish health over color outcomes.
        </p>
      </footer>
    </div>
  );
}

export default App;
