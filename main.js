```react
import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Trophy,
  Users,
  Calendar,
  TrendingUp,
  TrendingDown,
  Plus,
  Trash2,
  Award,
  Shield,
  Target,
  Hand,
  Sparkles,
  Download,
  Upload,
  RotateCcw,
  Shuffle,
  CheckCircle2,
  ChevronRight,
  ChevronDown,
  Search,
  Star,
  Activity,
  DollarSign,
  UserPlus,
  X,
  Info
} from 'lucide-react';

/**
 * ============================================================================
 * FANTACALCETTO MANAGER - Gestione Tornei & Partite tra Amici
 * ============================================================================
 * Funzionalità incluse:
 * 1. Rosa Giocatori con Card stile FUT (OVR iniziale 60, Valore iniziale €500.000)
 * 2. Organizzazione Partite (Squadra A vs Squadra B, bilanciamento automatico OVR)
 * 3. Live/Post-Match Tracker: Gol, Assist, Parate, Calcolo Voto Automatico o Manuale
 * 4. Assegnazione automatica MVP e motore di crescita dinamica (OVR & Valore €)
 * 5. Classifica generale ordinabile con Podio Top 3
 * 6. Persistenza in LocalStorage + Export/Import JSON per condivisione su WhatsApp/GitHub
 */

// --- COSTANTI & CONFIGURAZIONE ---
const STORAGE_KEY_PLAYERS = 'fantacalcetto_players_v1';
const STORAGE_KEY_MATCHES = 'fantacalcetto_matches_v1';

const INITIAL_OVR = 60;
const INITIAL_VALUE = 500000; // €500.000

const ROLES = {
  POR: { label: 'Portiere', short: 'POR', color: 'from-amber-500 to-yellow-600', badge: 'bg-amber-500/20 text-amber-300 border-amber-500/40' },
  DIF: { label: 'Difensore', short: 'DIF', color: 'from-blue-500 to-cyan-600', badge: 'bg-blue-500/20 text-blue-300 border-blue-500/40' },
  CEN: { label: 'Centrocampista', short: 'CEN', color: 'from-emerald-500 to-green-600', badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' },
  ATT: { label: 'Attaccante', short: 'ATT', color: 'from-rose-500 to-red-600', badge: 'bg-rose-500/20 text-rose-300 border-rose-500/40' }
};

// Dati di esempio iniziali per testare immediatamente l'app
const DEMO_PLAYERS = [
  {
    id: 'p1',
    name: 'Marco Rossi',
    role: 'ATT',
    ovr: 64,
    value: 780000,
    matchesPlayed: 3,
    wins: 2,
    losses: 1,
    goals: 6,
    assists: 2,
    saves: 0,
    mvps: 2,
    ratingSum: 22.5,
    history: [
      { matchId: 'm1', date: '2026-11-20', ovr: 62, value: 620000, rating: 7.5 },
      { matchId: 'm2', date: '2026-11-27', ovr: 62, value: 610000, rating: 6.0 },
      { matchId: 'm3', date: '2026-12-04', ovr: 64, value: 780000, rating: 9.0 }
    ]
  },
  {
    id: 'p2',
    name: 'Luca Bianchi',
    role: 'POR',
    ovr: 63,
    value: 710000,
    matchesPlayed: 3,
    wins: 2,
    losses: 1,
    goals: 0,
    assists: 1,
    saves: 19,
    mvps: 1,
    ratingSum: 21.8,
    history: []
  },
  {
    id: 'p3',
    name: 'Andrea Verdi',
    role: 'CEN',
    ovr: 62,
    value: 650000,
    matchesPlayed: 3,
    wins: 2,
    losses: 1,
    goals: 3,
    assists: 5,
    saves: 0,
    mvps: 0,
    ratingSum: 20.7,
    history: []
  },
  {
    id: 'p4',
    name: 'Davide Neri',
    role: 'DIF',
    ovr: 61,
    value: 580000,
    matchesPlayed: 3,
    wins: 1,
    losses: 2,
    goals: 1,
    assists: 2,
    saves: 2,
    mvps: 0,
    ratingSum: 19.5,
    history: []
  },
  {
    id: 'p5',
    name: 'Simone Gallo',
    role: 'ATT',
    ovr: 61,
    value: 600000,
    matchesPlayed: 2,
    wins: 1,
    losses: 1,
    goals: 4,
    assists: 1,
    saves: 0,
    mvps: 0,
    ratingSum: 13.8,
    history: []
  },
  {
    id: 'p6',
    name: 'Matteo Conti',
    role: 'POR',
    ovr: 59,
    value: 470000,
    matchesPlayed: 2,
    wins: 0,
    losses: 2,
    goals: 0,
    assists: 0,
    saves: 11,
    mvps: 0,
    ratingSum: 11.4,
    history: []
  },
  {
    id: 'p7',
    name: 'Alessandro Ricci',
    role: 'DIF',
    ovr: 60,
    value: 520000,
    matchesPlayed: 2,
    wins: 1,
    losses: 1,
    goals: 1,
    assists: 1,
    saves: 1,
    mvps: 0,
    ratingSum: 12.6,
    history: []
  },
  {
    id: 'p8',
    name: 'Federico Bruno',
    role: 'CEN',
    ovr: 62,
    value: 640000,
    matchesPlayed: 3,
    wins: 2,
    losses: 1,
    goals: 2,
    assists: 4,
    saves: 0,
    mvps: 0,
    ratingSum: 20.1,
    history: []
  }
];

const DEMO_MATCHES = [
  {
    id: 'm3',
    date: '2026-12-04',
    title: 'Calcetto Giovedì Sera - Campo Centrale',
    teamAName: 'Bianchi',
    teamBName: 'Neri',
    scoreA: 7,
    scoreB: 5,
    mvpId: 'p1',
    performances: [
      { playerId: 'p1', team: 'A', goals: 4, assists: 1, saves: 0, rating: 9.0, ovrDelta: +2, valueDelta: +170000 },
      { playerId: 'p2', team: 'A', goals: 0, assists: 1, saves: 8, rating: 7.5, ovrDelta: +1, valueDelta: +80000 },
      { playerId: 'p3', team: 'A', goals: 2, assists: 3, saves: 0, rating: 8.0, ovrDelta: +1, valueDelta: +90000 },
      { playerId: 'p7', team: 'A', goals: 1, assists: 0, saves: 1, rating: 6.8, ovrDelta: +1, valueDelta: +40000 },
      { playerId: 'p5', team: 'B', goals: 3, assists: 0, saves: 0, rating: 7.2, ovrDelta: +1, valueDelta: +60000 },
      { playerId: 'p8', team: 'B', goals: 1, assists: 2, saves: 0, rating: 6.7, ovrDelta: 0, valueDelta: +20000 },
      { playerId: 'p4', team: 'B', goals: 1, assists: 1, saves: 0, rating: 6.0, ovrDelta: 0, valueDelta: -10000 },
      { playerId: 'p6', team: 'B', goals: 0, assists: 0, saves: 6, rating: 5.8, ovrDelta: 0, valueDelta: -20000 }
    ]
  }
];

// --- FUNZIONI DI UTILITÀ ---
const formatCurrency = (val) => {
  return new Intl.NumberFormat('it-IT', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0
  }).format(val);
};

const formatCompactCurrency = (val) => {
  if (val >= 1000000) {
    return `€${(val / 1000000).toFixed(2)}M`;
  }
  return `€${Math.round(val / 1000)}k`;
};

const getInitials = (name) => {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

// Stile card FUT in base all'Overall
const getCardTier = (ovr) => {
  if (ovr >= 85) {
    return {
      name: 'ICONA / TOTY',
      bg: 'bg-gradient-to-br from-indigo-950 via-blue-900 to-amber-500/40',
      border: 'border-amber-300/80 shadow-amber-500/20',
      text: 'text-amber-200',
      accent: 'text-amber-300'
    };
  }
  if (ovr >= 75) {
    return {
      name: 'ORO RARO',
      bg: 'bg-gradient-to-br from-yellow-600/40 via-amber-700/30 to-stone-900',
      border: 'border-yellow-400/70 shadow-yellow-500/15',
      text: 'text-yellow-100',
      accent: 'text-yellow-400'
    };
  }
  if (ovr >= 65) {
    return {
      name: 'ARGENTO RARO',
      bg: 'bg-gradient-to-br from-slate-400/30 via-slate-600/30 to-slate-900',
      border: 'border-slate-300/60 shadow-slate-400/10',
      text: 'text-slate-100',
      accent: 'text-slate-300'
    };
  }
  return {
    name: 'BRONZO PRO',
    bg: 'bg-gradient-to-br from-amber-800/40 via-stone-800/80 to-stone-950',
    border: 'border-amber-600/50 shadow-amber-900/20',
    text: 'text-amber-100',
    accent: 'text-amber-400'
  };
};

/**
 * Motore di calcolo automatico del Voto Partita (scala 4.0 - 10.0)
 * Prende in considerazione: ruolo, gol, assist, parate e risultato squadra.
 */
const calculateAutoRating = ({ role, goals, assists, saves, teamWon, teamDraw, goalsConceded }) => {
  let rating = 6.0;

  // Bonus offensivi
  const goalBonus = role === 'POR' ? 1.5 : role === 'DIF' ? 0.85 : 0.65;
  const assistBonus = 0.45;
  rating += goals * goalBonus;
  rating += assists * assistBonus;

  // Bonus parate ("patate")
  if (role === 'POR') {
    rating += saves * 0.25;
    // Malus gol subiti per il portiere
    rating -= Math.max(0, goalsConceded - 3) * 0.15;
  } else {
    // Salvataggi sulla linea / parate di giocatori di movimento
    rating += saves * 0.4;
  }

  // Esito squadra
  if (teamWon) rating += 0.5;
  else if (teamDraw) rating += 0.1;
  else rating -= 0.3;

  // Limiti 4.0 - 10.0 arrotondati a 0.1
  const clamped = Math.min(10.0, Math.max(4.0, rating));
  return Math.round(clamped * 10) / 10;
};

/**
 * Motore di aggiornamento Overall e Valore di Mercato post-partita
 */
const calculateProgression = ({ currentOvr, currentValue, rating, goals, assists, saves, isMvp, teamWon }) => {
  let ovrDelta = 0;

  if (rating >= 8.5) ovrDelta = 2;
  else if (rating >= 7.0) ovrDelta = 1;
  else if (rating >= 5.6) ovrDelta = 0;
  else if (rating >= 4.8) ovrDelta = -1;
  else ovrDelta = -2;

  if (isMvp) ovrDelta += 1;

  const newOvr = Math.min(99, Math.max(40, currentOvr + ovrDelta));
  const actualOvrDelta = newOvr - currentOvr;

  // Calcolo variazione valore di mercato (€)
  let valueDelta = 0;
  valueDelta += actualOvrDelta * 65000; // Ogni punto OVR vale €65k
  valueDelta += goals * 15000;
  valueDelta += assists * 10000;
  valueDelta += saves * 5000;
  if (isMvp) valueDelta += 50000;
  if (teamWon) valueDelta += 15000;
  if (rating < 5.5) valueDelta -= 30000;

  // Arrotonda alle migliaia
  valueDelta = Math.round(valueDelta / 1000) * 1000;
  const newValue = Math.max(100000, currentValue + valueDelta);
  const actualValueDelta = newValue - currentValue;

  return {
    newOvr,
    ovrDelta: actualOvrDelta,
    newValue,
    valueDelta: actualValueDelta
  };
};

// ============================================================================
// COMPONENTE PRINCIPALE APP
// ============================================================================
export default function App() {
  // Stati principali
  const [activeTab, setActiveTab] = useState('dashboard'); // dashboard | players | new-match | matches | leaderboard
  const [players, setPlayers] = useState([]);
  const [matches, setMatches] = useState([]);
  const [toast, setToast] = useState(null);
  const [selectedPlayerModal, setSelectedPlayerModal] = useState(null);
  const [confirmModal, setConfirmModal] = useState(null);

  const fileInputRef = useRef(null);

  // Caricamento iniziale da localStorage
  useEffect(() => {
    try {
      const savedPlayers = localStorage.getItem(STORAGE_KEY_PLAYERS);
      const savedMatches = localStorage.getItem(STORAGE_KEY_MATCHES);

      if (savedPlayers && savedMatches) {
        setPlayers(JSON.parse(savedPlayers));
        setMatches(JSON.parse(savedMatches));
      } else {
        // Primo avvio: carica dati dimostrativi
        setPlayers(DEMO_PLAYERS);
        setMatches(DEMO_MATCHES);
      }
    } catch (e) {
      console.error('Errore lettura localStorage:', e);
      setPlayers(DEMO_PLAYERS);
      setMatches(DEMO_MATCHES);
    }
  }, []);

  // Salvataggio automatico su localStorage
  useEffect(() => {
    if (players.length > 0 || matches.length > 0) {
      try {
        localStorage.setItem(STORAGE_KEY_PLAYERS, JSON.stringify(players));
        localStorage.setItem(STORAGE_KEY_MATCHES, JSON.stringify(matches));
      } catch (e) {
        console.error('Errore salvataggio localStorage:', e);
      }
    }
  }, [players, matches]);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  // --- GESTIONE GIOCATORI ---
  const handleAddPlayer = (name, role) => {
    const trimmed = name.trim();
    if (!trimmed) return;

    const newPlayer = {
      id: `p_${Date.now()}`,
      name: trimmed,
      role,
      ovr: INITIAL_OVR,
      value: INITIAL_VALUE,
      matchesPlayed: 0,
      wins: 0,
      losses: 0,
      goals: 0,
      assists: 0,
      saves: 0,
      mvps: 0,
      ratingSum: 0,
      history: []
    };

    setPlayers((prev) => [newPlayer, ...prev]);
    showToast(`${trimmed} aggiunto alla rosa (OVR ${INITIAL_OVR} | €500.000)!`);
  };

  const handleDeletePlayer = (playerId) => {
    setConfirmModal({
      title: 'Elimina Giocatore',
      message: 'Sei sicuro di voler rimuovere questo giocatore dalla rosa? Lo storico partite rimarrà salvato.',
      onConfirm: () => {
        setPlayers((prev) => prev.filter((p) => p.id !== playerId));
        setConfirmModal(null);
        setSelectedPlayerModal(null);
        showToast('Giocatore rimosso dalla rosa.', 'info');
      }
    });
  };

  // --- SALVATAGGIO NUOVA PARTITA & AGGIORNAMENTO STATISTICHE ---
  const handleSaveMatch = (matchData) => {
    const { date, title, teamAName, teamBName, performances, mvpId } = matchData;

    const scoreA = performances
      .filter((p) => p.team === 'A')
      .reduce((acc, p) => acc + p.goals, 0);
    const scoreB = performances
      .filter((p) => p.team === 'B')
      .reduce((acc, p) => acc + p.goals, 0);

    const matchId = `m_${Date.now()}`;

    // Calcola progressioni per ogni giocatore partecipante
    const enrichedPerformances = performances.map((perf) => {
      const player = players.find((pl) => pl.id === perf.playerId);
      if (!player) return perf;

      const isTeamA = perf.team === 'A';
      const teamWon = isTeamA ? scoreA > scoreB : scoreB > scoreA;
      const isMvp = perf.playerId === mvpId;

      const progression = calculateProgression({
        currentOvr: player.ovr,
        currentValue: player.value,
        rating: perf.rating,
        goals: perf.goals,
        assists: perf.assists,
        saves: perf.saves,
        isMvp,
        teamWon
      });

      return {
        ...perf,
        ovrDelta: progression.ovrDelta,
        valueDelta: progression.valueDelta,
        newOvr: progression.newOvr,
        newValue: progression.newValue
      };
    });

    // Aggiorna lo stato di tutti i giocatori partecipanti
    setPlayers((prevPlayers) =>
      prevPlayers.map((player) => {
        const perf = enrichedPerformances.find((p) => p.playerId === player.id);
        if (!perf) return player;

        const isTeamA = perf.team === 'A';
        const teamWon = isTeamA ? scoreA > scoreB : scoreB > scoreA;
        const teamLost = isTeamA ? scoreA < scoreB : scoreB < scoreA;
        const isMvp = player.id === mvpId;

        return {
          ...player,
          ovr: perf.newOvr,
          value: perf.newValue,
          matchesPlayed: player.matchesPlayed + 1,
          wins: player.wins + (teamWon ? 1 : 0),
          losses: player.losses + (teamLost ? 1 : 0),
          goals: player.goals + perf.goals,
          assists: player.assists + perf.assists,
          saves: player.saves + perf.saves,
          mvps: player.mvps + (isMvp ? 1 : 0),
          ratingSum: Math.round((player.ratingSum + perf.rating) * 10) / 10,
          history: [
            ...player.history,
            {
              matchId,
              date,
              ovr: perf.newOvr,
              value: perf.newValue,
              rating: perf.rating
            }
          ]
        };
      })
    );

    const newMatch = {
      id: matchId,
      date,
      title: title.trim() || `Partita del ${date}`,
      teamAName: teamAName.trim() || 'Squadra A',
      teamBName: teamBName.trim() || 'Squadra B',
      scoreA,
      scoreB,
      mvpId,
      performances: enrichedPerformances
    };

    setMatches((prev) => [newMatch, ...prev]);
    setActiveTab('matches');
    showToast('Partita salvata! Overall, Valori di Mercato e Classifica aggiornati!');
  };

  // --- EXPORT / IMPORT / RESET PER GITHUB & CONDIVISIONE ---
  const handleExportJSON = () => {
    const data = {
      exportedAt: new Date().toISOString(),
      app: 'Fantacalcetto Manager',
      players,
      matches
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fantacalcetto-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Database esportato in JSON! Puoi condividerlo o caricarlo su GitHub.');
  };

  const handleImportJSON = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target.result);
        if (Array.isArray(parsed.players) && Array.isArray(parsed.matches)) {
          setPlayers(parsed.players);
          setMatches(parsed.matches);
          showToast('Database importato con successo!');
        } else {
          showToast('File JSON non valido.', 'error');
        }
      } catch (err) {
        showToast('Errore durante la lettura del file JSON.', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleResetAll = () => {
    setConfirmModal({
      title: 'Azzera Tutto il Database',
      message: 'Vuoi cancellare tutti i giocatori e le partite per iniziare una nuova stagione da zero?',
      onConfirm: () => {
        setPlayers([]);
        setMatches([]);
        localStorage.removeItem(STORAGE_KEY_PLAYERS);
        localStorage.removeItem(STORAGE_KEY_MATCHES);
        setConfirmModal(null);
        showToast('Database azzerato! Pronto per la nuova stagione.', 'info');
      }
    });
  };

  const handleLoadDemo = () => {
    setPlayers(DEMO_PLAYERS);
    setMatches(DEMO_MATCHES);
    showToast('Dati dimostrativi caricati!');
  };

  // Statistiche globali per Dashboard
  const globalStats = useMemo(() => {
    const totalGoals = players.reduce((acc, p) => acc + p.goals, 0);
    const totalSaves = players.reduce((acc, p) => acc + p.saves, 0);
    const topScorer = [...players].sort((a, b) => b.goals - a.goals)[0];
    const topOvr = [...players].sort((a, b) => b.ovr - a.ovr || b.value - a.value)[0];
    const topValue = [...players].sort((a, b) => b.value - a.value)[0];

    return {
      totalPlayers: players.length,
      totalMatches: matches.length,
      totalGoals,
      totalSaves,
      topScorer,
      topOvr,
      topValue
    };
  }, [players, matches]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-emerald-500 selection:text-slate-950 pb-24 md:pb-10">
      {/* NOTIFICA TOAST */}
      {toast && (
        <div className="fixed top-4 right-4 z-50 animate-bounce">
          <div
            className={`flex items-center gap-3 px-4 py-3 rounded-xl shadow-2xl border backdrop-blur-md ${
              toast.type === 'error'
                ? 'bg-rose-950/90 border-rose-500 text-rose-100'
                : toast.type === 'info'
                ? 'bg-slate-900/95 border-slate-600 text-slate-100'
                : 'bg-emerald-950/90 border-emerald-500 text-emerald-100'
            }`}
          >
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <span className="text-sm font-medium">{toast.message}</span>
          </div>
        </div>
      )}

      {/* HEADER PRINCIPALE */}
      <header className="sticky top-0 z-30 bg-slate-950/85 backdrop-blur-xl border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div
            onClick={() => setActiveTab('dashboard')}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/20 group-hover:scale-105 transition-transform">
              <Trophy className="w-6 h-6 text-slate-950" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-black tracking-tight bg-gradient-to-r from-white via-slate-200 to-emerald-400 bg-clip-text text-transparent">
                FANTACALCETTO
              </h1>
              <p className="text-[10px] uppercase tracking-widest text-emerald-400 font-semibold -mt-1">
                League & Stats Manager
              </p>
            </div>
          </div>

          {/* NAVIGAZIONE DESKTOP */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-900/90 p-1 rounded-xl border border-slate-800">
            <NavButton
              active={activeTab === 'dashboard'}
              onClick={() => setActiveTab('dashboard')}
              icon={<Activity className="w-4 h-4" />}
              label="Dashboard"
            />
            <NavButton
              active={activeTab === 'players'}
              onClick={() => setActiveTab('players')}
              icon={<Users className="w-4 h-4" />}
              label={`Rosa (${players.length})`}
            />
            <NavButton
              active={activeTab === 'new-match'}
              onClick={() => setActiveTab('new-match')}
              icon={<Plus className="w-4 h-4" />}
              label="Nuova Partita"
              highlight
            />
            <NavButton
              active={activeTab === 'matches'}
              onClick={() => setActiveTab('matches')}
              icon={<Calendar className="w-4 h-4" />}
              label={`Partite (${matches.length})`}
            />
            <NavButton
              active={activeTab === 'leaderboard'}
              onClick={() => setActiveTab('leaderboard')}
              icon={<Trophy className="w-4 h-4" />}
              label="Classifica"
            />
          </nav>

          {/* AZIONI EXPORT / IMPORT */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleExportJSON}
              title="Esporta JSON per backup o GitHub"
              className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-emerald-400 transition-colors"
            >
              <Download className="w-4 h-4" />
            </button>
            <button
              onClick={() => fileInputRef.current?.click()}
              title="Importa JSON"
              className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-emerald-400 transition-colors"
            >
              <Upload className="w-4 h-4" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleImportJSON}
              className="hidden"
            />
          </div>
        </div>
      </header>

      {/* CONTENUTO PRINCIPALE */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {activeTab === 'dashboard' && (
          <DashboardView
            players={players}
            matches={matches}
            globalStats={globalStats}
            onNavigate={setActiveTab}
            onSelectPlayer={setSelectedPlayerModal}
            onLoadDemo={handleLoadDemo}
            onResetAll={handleResetAll}
          />
        )}

        {activeTab === 'players' && (
          <PlayersView
            players={players}
            onAddPlayer={handleAddPlayer}
            onSelectPlayer={setSelectedPlayerModal}
          />
        )}

        {activeTab === 'new-match' && (
          <NewMatchView
            players={players}
            onSaveMatch={handleSaveMatch}
            onGoToPlayers={() => setActiveTab('players')}
          />
        )}

        {activeTab === 'matches' && (
          <MatchesHistoryView
            matches={matches}
            players={players}
            onNewMatch={() => setActiveTab('new-match')}
          />
        )}

        {activeTab === 'leaderboard' && (
          <LeaderboardView
            players={players}
            onSelectPlayer={setSelectedPlayerModal}
          />
        )}
      </main>

      {/* BARRA NAVIGAZIONE MOBILE IN BASSO */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-slate-950/95 backdrop-blur-xl border-t border-slate-800 px-2 py-2 flex justify-around items-center">
        <MobileNavBtn
          active={activeTab === 'dashboard'}
          onClick={() => setActiveTab('dashboard')}
          icon={<Activity className="w-5 h-5" />}
          label="Home"
        />
        <MobileNavBtn
          active={activeTab === 'players'}
          onClick={() => setActiveTab('players')}
          icon={<Users className="w-5 h-5" />}
          label="Rosa"
        />
        <button
          onClick={() => setActiveTab('new-match')}
          className="flex flex-col items-center justify-center -mt-6 w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 text-slate-950 shadow-lg shadow-emerald-500/30 active:scale-95 transition-transform"
        >
          <Plus className="w-7 h-7 stroke-[2.5]" />
        </button>
        <MobileNavBtn
          active={activeTab === 'matches'}
          onClick={() => setActiveTab('matches')}
          icon={<Calendar className="w-5 h-5" />}
          label="Partite"
        />
        <MobileNavBtn
          active={activeTab === 'leaderboard'}
          onClick={() => setActiveTab('leaderboard')}
          icon={<Trophy className="w-5 h-5" />}
          label="Classifica"
        />
      </nav>

      {/* MODALE SCHEDA GIOCATORE DETTAGLIATA */}
      {selectedPlayerModal && (
        <PlayerDetailModal
          player={selectedPlayerModal}
          onClose={() => setSelectedPlayerModal(null)}
          onDelete={() => handleDeletePlayer(selectedPlayerModal.id)}
        />
      )}

      {/* MODALE CONFERMA AZIONE */}
      {confirmModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-white mb-2">{confirmModal.title}</h3>
            <p className="text-slate-300 text-sm mb-6">{confirmModal.message}</p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setConfirmModal(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium"
              >
                Annulla
              </button>
              <button
                onClick={confirmModal.onConfirm}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-semibold"
              >
                Conferma
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// --- COMPONENTI DI NAVIGAZIONE ---
function NavButton({ active, onClick, icon, label, highlight }) {
  if (highlight) {
    return (
      <button
        onClick={onClick}
        className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${
          active
            ? 'bg-emerald-400 text-slate-950 shadow-md shadow-emerald-500/20'
            : 'bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25 border border-emerald-500/30'
        }`}
      >
        {icon}
        <span>{label}</span>
      </button>
    );
  }
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-all ${
        active
          ? 'bg-slate-800 text-white shadow-sm'
          : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

function MobileNavBtn({ active, onClick, icon, label }) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center gap-1 px-3 py-1 rounded-lg transition-colors ${
        active ? 'text-emerald-400' : 'text-slate-400'
      }`}
    >
      {icon}
      <span className="text-[10px] font-semibold">{label}</span>
    </button>
  );
}

// ============================================================================
// 1. DASHBOARD VIEW
// ============================================================================
function DashboardView({
  players,
  matches,
  globalStats,
  onNavigate,
  onSelectPlayer,
  onLoadDemo,
  onResetAll
}) {
  const topPlayers = useMemo(() => {
    return [...players].sort((a, b) => b.ovr - a.ovr || b.value - a.value).slice(0, 4);
  }, [players]);

  const recentMatches = matches.slice(0, 3);

  return (
    <div className="space-y-8">
      {/* HERO BANNER */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-950 via-slate-900 to-slate-950 border border-emerald-500/20 p-6 sm:p-8 shadow-xl">
        <div className="absolute -right-12 -top-12 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" /> Stagione 2026/27 Attiva
            </div>
            <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
              Organizza le sfide, scala il ranking e diventa l'MVP.
            </h2>
            <p className="text-slate-300 text-sm sm:text-base">
              Ogni giocatore parte con <span className="text-emerald-400 font-bold">60 OVR</span> e{' '}
              <span className="text-amber-400 font-bold">€500.000</span> di valore. Registra gol,
              assist e parate per far crescere la tua card partita dopo partita.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => onNavigate('new-match')}
              className="flex items-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-500 hover:from-emerald-300 hover:to-teal-400 text-slate-950 font-extrabold text-sm shadow-lg shadow-emerald-500/25 transition-all active:scale-95"
            >
              <Plus className="w-5 h-5 stroke-[2.5]" />
              Registra Partita
            </button>
            <button
              onClick={() => onNavigate('players')}
              className="flex items-center gap-2 px-5 py-3.5 rounded-xl bg-slate-800/90 hover:bg-slate-800 text-white border border-slate-700 font-semibold text-sm transition-all"
            >
              <UserPlus className="w-4 h-4 text-emerald-400" />
              Aggiungi Giocatore
            </button>
          </div>
        </div>
      </div>

      {/* KPI STATISTICHE GLOBALI */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Giocatori in Rosa"
          value={globalStats.totalPlayers}
          sub={`${globalStats.totalMatches} partite giocate`}
          icon={<Users className="w-5 h-5 text-emerald-400" />}
        />
        <StatCard
          label="Gol Totali Segnati"
          value={globalStats.totalGoals}
          sub={
            globalStats.topScorer
              ? `Top: ${globalStats.topScorer.name} (${globalStats.topScorer.goals})`
              : 'Nessun gol'
          }
          icon={<Target className="w-5 h-5 text-rose-400" />}
        />
        <StatCard
          label="Parate Effettuate"
          value={globalStats.totalSaves}
          sub="Muro difensivo"
          icon={<Hand className="w-5 h-5 text-amber-400" />}
        />
        <StatCard
          label="Giocatore Più Prezioso"
          value={globalStats.topValue ? formatCompactCurrency(globalStats.topValue.value) : '€0'}
          sub={
            globalStats.topValue
              ? `${globalStats.topValue.name} (OVR ${globalStats.topValue.ovr})`
              : '-'
          }
          icon={<TrendingUp className="w-5 h-5 text-cyan-400" />}
        />
      </div>

      {/* TOP 4 CARD GIOCATORI */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-400" /> Top Player della Lega
          </h3>
          <button
            onClick={() => onNavigate('leaderboard')}
            className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1"
          >
            Vedi Classifica Completa <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {topPlayers.length === 0 ? (
          <EmptyState
            title="Nessun giocatore registrato"
            description="Aggiungi i tuoi amici nella sezione Rosa o carica i dati di esempio per iniziare."
            actionLabel="Carica Dati di Esempio"
            onAction={onLoadDemo}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {topPlayers.map((player) => (
              <FutPlayerCard
                key={player.id}
                player={player}
                onClick={() => onSelectPlayer(player)}
              />
            ))}
          </div>
        )}
      </section>

      {/* ULTIME PARTITE & GESTIONE DATI */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Calendar className="w-5 h-5 text-emerald-400" /> Ultime Partite Giocate
            </h3>
            <button
              onClick={() => onNavigate('matches')}
              className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1"
            >
              Storico Completo <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {recentMatches.length === 0 ? (
            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-8 text-center">
              <p className="text-slate-400 text-sm">Nessuna partita registrata finora.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentMatches.map((match) => {
                const mvp = players.find((p) => p.id === match.mvpId);
                return (
                  <div
                    key={match.id}
                    onClick={() => onNavigate('matches')}
                    className="bg-slate-900/80 hover:bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl p-4 transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <div className="text-xs text-slate-400 mb-1">
                        {match.date} • {match.title}
                      </div>
                      <div className="flex items-center gap-3 text-base sm:text-lg font-black text-white">
                        <span>{match.teamAName}</span>
                        <span className="px-3 py-0.5 rounded-lg bg-slate-800 text-emerald-400 font-mono">
                          {match.scoreA} - {match.scoreB}
                        </span>
                        <span>{match.teamBName}</span>
                      </div>
                    </div>

                    {mvp && (
                      <div className="flex items-center gap-2 bg-amber-500/10 border border-amber-500/30 px-3 py-1.5 rounded-xl self-start sm:self-center">
                        <Trophy className="w-4 h-4 text-amber-400" />
                        <div className="text-xs">
                          <span className="text-amber-300/80 block text-[10px] uppercase font-bold">
                            MVP Partita
                          </span>
                          <span className="font-bold text-amber-200">{mvp.name}</span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* BOX GESTIONE DATABASE / GITHUB */}
        <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <h4 className="font-bold text-white flex items-center gap-2">
              <Info className="w-4 h-4 text-emerald-400" /> Gestione Dati & Condivisione
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Tutti i dati sono salvati automaticamente nel tuo browser. Usa i pulsanti in alto per
              esportare il file JSON e condividerlo sul gruppo WhatsApp o nel repository GitHub.
            </p>
          </div>
          <div className="space-y-2 pt-2">
            <button
              onClick={onLoadDemo}
              className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <Sparkles className="w-4 h-4 text-amber-400" /> Ripristina Giocatori Demo
            </button>
            <button
              onClick={onResetAll}
              className="w-full py-2.5 px-4 rounded-xl bg-rose-950/40 hover:bg-rose-950/70 border border-rose-500/30 text-rose-300 text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <RotateCcw className="w-4 h-4" /> Azzera Stagione (Nuovo Torneo)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, sub, icon }) {
  return (
    <div className="bg-slate-900/80 border border-slate-800/90 rounded-2xl p-4 sm:p-5 flex flex-col justify-between">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-medium text-slate-400">{label}</span>
        <div className="p-2 rounded-lg bg-slate-800/80">{icon}</div>
      </div>
      <div>
        <div className="text-2xl sm:text-3xl font-black text-white">{value}</div>
        <div className="text-xs text-slate-400 mt-1 truncate">{sub}</div>
      </div>
    </div>
  );
}

// ============================================================================
// 2. GESTIONE GIOCATORI (ROSA)
// ============================================================================
function PlayersView({ players, onAddPlayer, onSelectPlayer }) {
  const [name, setName] = useState('');
  const [role, setRole] = useState('CEN');
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAddPlayer(name, role);
    setName('');
  };

  const filteredPlayers = useMemo(() => {
    return players
      .filter((p) => (roleFilter === 'ALL' ? true : p.role === roleFilter))
      .filter((p) => p.name.toLowerCase().includes(searchQuery.toLowerCase()))
      .sort((a, b) => b.ovr - a.ovr || b.value - a.value);
  }, [players, roleFilter, searchQuery]);

  return (
    <div className="space-y-6">
      {/* FORM AGGIUNTA GIOCATORE */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-xl font-black text-white flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-emerald-400" /> Registra Nuovo Giocatore
            </h2>
            <p className="text-xs text-slate-400">
              Ogni nuovo iscritto parte con <strong className="text-white">60 Overall</strong> e{' '}
              <strong className="text-emerald-400">€500.000</strong> di valutazione iniziale.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-6">
            <input
              type="text"
              placeholder="Nome e Cognome (es. Lorenzo Pellegrini)"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 focus:border-emerald-500 focus:outline-none text-sm text-white placeholder-slate-500"
              required
            />
          </div>
          <div className="sm:col-span-3">
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 focus:border-emerald-500 focus:outline-none text-sm text-white"
            >
              {Object.entries(ROLES).map(([key, val]) => (
                <option key={key} value={key}>
                  {val.short} - {val.label}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-3">
            <button
              type="submit"
              className="w-full h-full py-3 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 transition-colors"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" /> Aggiungi in Rosa
            </button>
          </div>
        </form>
      </div>

      {/* FILTRI RICERCA */}
      <div className="flex flex-col sm:flex-row gap-3 justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Cerca giocatore..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-sm text-white focus:border-emerald-500 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {['ALL', 'POR', 'DIF', 'CEN', 'ATT'].map((r) => (
            <button
              key={r}
              onClick={() => setRoleFilter(r)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${
                roleFilter === r
                  ? 'bg-emerald-500 text-slate-950'
                  : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              {r === 'ALL' ? 'Tutti' : ROLES[r].label}
            </button>
          ))}
        </div>
      </div>

      {/* GRIGLIA CARD GIOCATORI */}
      {filteredPlayers.length === 0 ? (
        <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-12 text-center">
          <p className="text-slate-400">Nessun giocatore trovato con i filtri selezionati.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {filteredPlayers.map((player) => (
            <FutPlayerCard
              key={player.id}
              player={player}
              onClick={() => onSelectPlayer(player)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// CARD GIOCATORE STILE FIFA / EA FC
// ============================================================================
function FutPlayerCard({ player, onClick }) {
  const tier = getCardTier(player.ovr);
  const roleInfo = ROLES[player.role] || ROLES.CEN;
  const avgRating =
    player.matchesPlayed > 0 ? (player.ratingSum / player.matchesPlayed).toFixed(1) : '-';
  const valueDiff = player.value - INITIAL_VALUE;

  return (
    <div
      onClick={onClick}
      className={`group relative rounded-3xl p-5 border-2 ${tier.bg} ${tier.border} shadow-xl cursor-pointer transition-all duration-200 hover:-translate-y-1.5 hover:shadow-2xl overflow-hidden`}
    >
      {/* Badge MVP se ha vinto premi */}
      {player.mvps > 0 && (
        <div className="absolute top-3 right-3 flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-400 text-slate-950 text-[11px] font-black shadow-md">
          <Trophy className="w-3 h-3" /> {player.mvps} MVP
        </div>
      )}

      {/* Top Section: Rating + Ruolo + Avatar */}
      <div className="flex items-center gap-4 mb-4">
        <div className="flex flex-col items-center">
          <span className={`text-4xl font-black leading-none ${tier.accent}`}>{player.ovr}</span>
          <span className="text-xs font-extrabold tracking-wider text-slate-300 mt-1">
            {roleInfo.short}
          </span>
        </div>

        <div className="w-16 h-16 rounded-2xl bg-slate-950/60 border border-white/15 flex items-center justify-center text-xl font-black text-white shadow-inner">
          {getInitials(player.name)}
        </div>
      </div>

      {/* Nome Giocatore */}
      <div className="border-b border-white/15 pb-2.5 mb-3">
        <h3 className={`text-lg font-black truncate ${tier.text}`}>{player.name}</h3>
        <div className="flex items-center justify-between text-xs mt-0.5">
          <span className="text-slate-300 font-semibold">{formatCurrency(player.value)}</span>
          {valueDiff !== 0 && (
            <span
              className={`flex items-center font-bold ${
                valueDiff > 0 ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {valueDiff > 0 ? '+' : ''}
              {formatCompactCurrency(valueDiff)}
            </span>
          )}
        </div>
      </div>

      {/* Griglia Statistiche */}
      <div className="grid grid-cols-4 gap-1 text-center text-xs">
        <div className="bg-black/25 rounded-lg py-1.5">
          <div className="text-[10px] text-slate-400 font-bold">GOL</div>
          <div className="font-black text-white text-sm">{player.goals}</div>
        </div>
        <div className="bg-black/25 rounded-lg py-1.5">
          <div className="text-[10px] text-slate-400 font-bold">ASS</div>
          <div className="font-black text-white text-sm">{player.assists}</div>
        </div>
        <div className="bg-black/25 rounded-lg py-1.5">
          <div className="text-[10px] text-slate-400 font-bold">PAR</div>
          <div className="font-black text-white text-sm">{player.saves}</div>
        </div>
        <div className="bg-black/25 rounded-lg py-1.5">
          <div className="text-[10px] text-slate-400 font-bold">MED</div>
          <div className="font-black text-emerald-400 text-sm">{avgRating}</div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 3. CREAZIONE E REGISTRAZIONE PARTITA (CON GOL, ASSIST, PARATE, VOTI E MVP)
// ============================================================================
function NewMatchView({ players, onSaveMatch, onGoToPlayers }) {
  const [step, setStep] = useState(1); // 1: Convocazioni & Squadre | 2: Tabellino, Gol, Assist, Parate & MVP
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [title, setTitle] = useState('Calcetto Settimanale');
  const [teamAName, setTeamAName] = useState('Squadra A (Bianchi)');
  const [teamBName, setTeamBName] = useState('Squadra B (Colorati)');

  // Mappa { playerId: 'A' | 'B' }
  const [selectedTeams, setSelectedTeams] = useState({});

  // Mappa { playerId: { goals, assists, saves, rating, manualRating } }
  const [statsMap, setStatsMap] = useState({});
  const [manualMvpId, setManualMvpId] = useState(null);

  if (players.length < 2) {
    return (
      <EmptyState
        title="Servono almeno 2 giocatori in rosa"
        description="Prima di organizzare una partita, aggiungi i tuoi amici nella sezione Rosa."
        actionLabel="Vai alla Rosa Giocatori"
        onAction={onGoToPlayers}
      />
    );
  }

  // Toggle assegnazione squadra (Nessuna -> A -> B -> Nessuna)
  const togglePlayerTeam = (playerId, targetTeam) => {
    setSelectedTeams((prev) => {
      const copy = { ...prev };
      if (copy[playerId] === targetTeam) {
        delete copy[playerId];
      } else {
        copy[playerId] = targetTeam;
      }
      return copy;
    });
  };

  // Genera squadre bilanciate in base all'Overall dei giocatori selezionati (o tutti se <2 selezionati)
  const handleAutoBalance = () => {
    let pool = Object.keys(selectedTeams);
    if (pool.length < 2) {
      pool = players.slice(0, 10).map((p) => p.id);
    }

    const sortedPool = pool
      .map((id) => players.find((p) => p.id === id))
      .filter(Boolean)
      .sort((a, b) => b.ovr - a.ovr);

    const balanced = {};
    // Distribuzione a serpentina (1->A, 2->B, 3->B, 4->A...) per equilibrare gli OVR
    sortedPool.forEach((p, idx) => {
      const mod = idx % 4;
      balanced[p.id] = mod === 0 || mod === 3 ? 'A' : 'B';
    });

    setSelectedTeams(balanced);
  };

  const teamAPlayers = players.filter((p) => selectedTeams[p.id] === 'A');
  const teamBPlayers = players.filter((p) => selectedTeams[p.id] === 'B');

  const avgOvrA =
    teamAPlayers.length > 0
      ? (teamAPlayers.reduce((acc, p) => acc + p.ovr, 0) / teamAPlayers.length).toFixed(1)
      : 0;
  const avgOvrB =
    teamBPlayers.length > 0
      ? (teamBPlayers.reduce((acc, p) => acc + p.ovr, 0) / teamBPlayers.length).toFixed(1)
      : 0;

  // Passaggio allo Step 2: inizializza statistiche partita
  const proceedToScoreboard = () => {
    const initialStats = {};
    [...teamAPlayers, ...teamBPlayers].forEach((p) => {
      initialStats[p.id] = statsMap[p.id] || {
        goals: 0,
        assists: 0,
        saves: 0,
        rating: 6.5,
        isManualRating: false
      };
    });
    setStatsMap(initialStats);
    setStep(2);
  };

  // Calcolo live punteggi e voti automatici
  const liveScoreA = teamAPlayers.reduce((acc, p) => acc + (statsMap[p.id]?.goals || 0), 0);
  const liveScoreB = teamBPlayers.reduce((acc, p) => acc + (statsMap[p.id]?.goals || 0), 0);

  // Aggiorna gol/assist/parate e ricalcola il voto automatico se non impostato manualmente
  const updatePlayerMatchStat = (playerId, field, delta) => {
    setStatsMap((prev) => {
      const current = prev[playerId] || {
        goals: 0,
        assists: 0,
        saves: 0,
        rating: 6.0,
        isManualRating: false
      };
      const updatedVal = Math.max(0, (current[field] || 0) + delta);
      const next = {
        ...prev,
        [playerId]: {
          ...current,
          [field]: updatedVal
        }
      };

      // Ricalcola i punteggi aggiornati per assegnare bonus vittoria/sconfitta nei voti auto
      const newScoreA = teamAPlayers.reduce((acc, p) => acc + (next[p.id]?.goals || 0), 0);
      const newScoreB = teamBPlayers.reduce((acc, p) => acc + (next[p.id]?.goals || 0), 0);

      [...teamAPlayers, ...teamBPlayers].forEach((pl) => {
        const st = next[pl.id];
        if (st && !st.isManualRating) {
          const isA = selectedTeams[pl.id] === 'A';
          const teamWon = isA ? newScoreA > newScoreB : newScoreB > newScoreA;
          const teamDraw = newScoreA === newScoreB;
          const goalsConceded = isA ? newScoreB : newScoreA;

          next[pl.id] = {
            ...st,
            rating: calculateAutoRating({
              role: pl.role,
              goals: st.goals,
              assists: st.assists,
              saves: st.saves,
              teamWon,
              teamDraw,
              goalsConceded
            })
          };
        }
      });

      return next;
    });
  };

  const handleManualRatingChange = (playerId, newRating) => {
    const val = Math.min(10, Math.max(4, parseFloat(newRating) || 6.0));
    setStatsMap((prev) => ({
      ...prev,
      [playerId]: {
        ...prev[playerId],
        rating: val,
        isManualRating: true
      }
    }));
  };

  // Determina automaticamente l'MVP (voto più alto, a parità più gol+assist+parate)
  const autoMvpId = useMemo(() => {
    const allParticipants = [...teamAPlayers, ...teamBPlayers];
    if (allParticipants.length === 0) return null;

    const sorted = [...allParticipants].sort((a, b) => {
      const stA = statsMap[a.id] || { rating: 6, goals: 0, assists: 0, saves: 0 };
      const stB = statsMap[b.id] || { rating: 6, goals: 0, assists: 0, saves: 0 };
      if (stB.rating !== stA.rating) return stB.rating - stA.rating;
      const contribB = stB.goals * 2 + stB.assists + stB.saves * 0.5;
      const contribA = stA.goals * 2 + stA.assists + stA.saves * 0.5;
      return contribB - contribA;
    });

    return sorted[0]?.id || null;
  }, [teamAPlayers, teamBPlayers, statsMap]);

  const effectiveMvpId = manualMvpId || autoMvpId;

  const handleFinalizeMatch = () => {
    const performances = [...teamAPlayers, ...teamBPlayers].map((p) => {
      const st = statsMap[p.id] || { goals: 0, assists: 0, saves: 0, rating: 6.0 };
      return {
        playerId: p.id,
        team: selectedTeams[p.id],
        goals: st.goals,
        assists: st.assists,
        saves: st.saves,
        rating: st.rating
      };
    });

    onSaveMatch({
      date,
      title,
      teamAName,
      teamBName,
      performances,
      mvpId: effectiveMvpId
    });
  };

  return (
    <div className="space-y-6">
      {/* STEPPER HEADER */}
      <div className="flex items-center justify-between bg-slate-900/90 border border-slate-800 rounded-2xl p-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setStep(1)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors ${
              step === 1 ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-300'
            }`}
          >
            1. Formazioni
          </button>
          <ChevronRight className="w-4 h-4 text-slate-600" />
          <button
            disabled={teamAPlayers.length === 0 || teamBPlayers.length === 0}
            onClick={proceedToScoreboard}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors disabled:opacity-40 ${
              step === 2 ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-300'
            }`}
          >
            2. Gol, Assist, Parate & MVP
          </button>
        </div>

        {step === 1 && (
          <button
            onClick={handleAutoBalance}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 text-xs font-bold transition-colors"
          >
            <Shuffle className="w-4 h-4" /> Bilancia Squadre (OVR)
          </button>
        )}
      </div>

      {/* STEP 1: ORGANIZZAZIONE SQUADRE */}
      {step === 1 && (
        <div className="space-y-6">
          {/* Dettagli Partita */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Data</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">
                Titolo / Campo
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-emerald-400 mb-1">
                Nome Squadra A
              </label>
              <input
                type="text"
                value={teamAName}
                onChange={(e) => setTeamAName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-emerald-500/30 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-cyan-400 mb-1">
                Nome Squadra B
              </label>
              <input
                type="text"
                value={teamBName}
                onChange={(e) => setTeamBName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-cyan-500/30 text-sm text-white"
              />
            </div>
          </div>

          {/* Riepilogo Squadre Selezionate */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-emerald-950/20 border border-emerald-500/30 rounded-2xl p-4">
              <div className="flex justify-between items-center mb-3">
                <h3 className="font-bold text-emerald-300">
                  {teamAName} ({teamAPlayers.length})
                </h3>
                <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300">
                  Media OVR: {avgOvrA}
                </span>
              </div>
              <div className="flex flex-wrap gap-2 min-h-[44px]">
                {teamAPlayers.length === 0 ? (
                  <span className="text-xs text-slate-500">
                    Seleziona i giocatori per la Squadra A dalla lista sotto
                  </span>
                ) : (
                  teamAPlayers.map((p) => (
                    <span
                      key={p.id}
                      onClick={() => togglePlayerTeam(p.id, 'A')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-xs font-bold text-white cursor-pointer hover:bg-rose-500/20 hover:border-rose-500/40"
                    >
                      {p.name} <span className="text-emerald-300">({p.ovr})</span>
                      <X className="w-3 h-3 opacity-70" />
                    </span>
                  ))
                )}
              </div>
            </div>

            <div className="bg-cyan-950/20 border border-cyan-500/30 rounded-2xl p-4">
              <div className="flex justify-between items-center mb-3">
                <h3 className="font-bold text-cyan-300">
                  {teamBName} ({teamBPlayers.length})
                </h3>
                <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-cyan-500/20 text-cyan-300">
                  Media OVR: {avgOvrB}
                </span>
              </div>
              <div className="flex flex-wrap gap-2 min-h-[44px]">
                {teamBPlayers.length === 0 ? (
                  <span className="text-xs text-slate-500">
                    Seleziona i giocatori per la Squadra B dalla lista sotto
                  </span>
                ) : (
                  teamBPlayers.map((p) => (
                    <span
                      key={p.id}
                      onClick={() => togglePlayerTeam(p.id, 'B')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-500/20 border border-cyan-500/40 text-xs font-bold text-white cursor-pointer hover:bg-rose-500/20 hover:border-rose-500/40"
                    >
                      {p.name} <span className="text-cyan-300">({p.ovr})</span>
                      <X className="w-3 h-3 opacity-70" />
                    </span>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Lista Tutti i Giocatori da Convocare */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
            <h4 className="text-sm font-bold text-white mb-3">
              Convoca Giocatori ({teamAPlayers.length + teamBPlayers.length} selezionati)
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {players.map((p) => {
                const assigned = selectedTeams[p.id];
                return (
                  <div
                    key={p.id}
                    className={`flex items-center justify-between p-3 rounded-xl border transition-all ${
                      assigned === 'A'
                        ? 'bg-emerald-950/30 border-emerald-500/50'
                        : assigned === 'B'
                        ? 'bg-cyan-950/30 border-cyan-500/50'
                        : 'bg-slate-950/70 border-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-xs font-black px-2 py-1 rounded-lg bg-slate-800 text-amber-400">
                        {p.ovr}
                      </span>
                      <div className="truncate">
                        <div className="text-sm font-bold text-white truncate">{p.name}</div>
                        <div className="text-[10px] text-slate-400">{ROLES[p.role]?.label}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => togglePlayerTeam(p.id, 'A')}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-black transition-colors ${
                          assigned === 'A'
                            ? 'bg-emerald-500 text-slate-950'
                            : 'bg-slate-800 text-slate-400 hover:text-emerald-400'
                        }`}
                      >
                        Sq. A
                      </button>
                      <button
                        type="button"
                        onClick={() => togglePlayerTeam(p.id, 'B')}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-black transition-colors ${
                          assigned === 'B'
                            ? 'bg-cyan-500 text-slate-950'
                            : 'bg-slate-800 text-slate-400 hover:text-cyan-400'
                        }`}
                      >
                        Sq. B
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              disabled={teamAPlayers.length === 0 || teamBPlayers.length === 0}
              onClick={proceedToScoreboard}
              className="px-6 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-slate-950 font-black text-sm flex items-center gap-2 shadow-lg shadow-emerald-500/20"
            >
              Vai al Tabellino Partita <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: INSERIMENTO GOL, ASSIST, PARATE, VOTI E MVP */}
      {step === 2 && (
        <div className="space-y-6">
          {/* TABELLONE PUNTEGGIO LIVE */}
          <div className="bg-gradient-to-r from-emerald-950/60 via-slate-900 to-cyan-950/60 border border-slate-700 rounded-3xl p-6 text-center shadow-xl">
            <div className="text-xs uppercase tracking-widest text-slate-400 font-bold mb-2">
              Risultato Finale Calcolato dai Gol
            </div>
            <div className="flex items-center justify-center gap-4 sm:gap-8">
              <div className="flex-1 text-right">
                <div className="text-base sm:text-xl font-black text-emerald-300 truncate">
                  {teamAName}
                </div>
              </div>
              <div className="flex items-center gap-3 px-5 py-2.5 rounded-2xl bg-slate-950 border border-slate-800 text-3xl sm:text-5xl font-black font-mono text-white">
                <span className="text-emerald-400">{liveScoreA}</span>
                <span className="text-slate-600 text-2xl">-</span>
                <span className="text-cyan-400">{liveScoreB}</span>
              </div>
              <div className="flex-1 text-left">
                <div className="text-base sm:text-xl font-black text-cyan-300 truncate">
                  {teamBName}
                </div>
              </div>
            </div>
          </div>

          {/* SEZIONE SQUADRA A & B */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <TeamScoreSheet
              teamTitle={teamAName}
              accentColor="emerald"
              teamPlayers={teamAPlayers}
              statsMap={statsMap}
              mvpId={effectiveMvpId}
              onUpdateStat={updatePlayerMatchStat}
              onRatingChange={handleManualRatingChange}
              onSetMvp={setManualMvpId}
            />

            <TeamScoreSheet
              teamTitle={teamBName}
              accentColor="cyan"
              teamPlayers={teamBPlayers}
              statsMap={statsMap}
              mvpId={effectiveMvpId}
              onUpdateStat={updatePlayerMatchStat}
              onRatingChange={handleManualRatingChange}
              onSetMvp={setManualMvpId}
            />
          </div>

          {/* BARRA CONFERMA FINALE */}
          <div className="bg-slate-900 border border-amber-500/30 rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center">
                <Trophy className="w-6 h-6 text-amber-400" />
              </div>
              <div>
                <div className="text-xs text-amber-400 font-bold uppercase">
                  MVP della Partita (Bonus +1 OVR & +€50k)
                </div>
                <div className="text-lg font-black text-white">
                  {players.find((p) => p.id === effectiveMvpId)?.name || 'Nessuno'}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              <button
                onClick={() => setStep(1)}
                className="px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-semibold"
              >
                Indietro
              </button>
              <button
                onClick={handleFinalizeMatch}
                className="flex-1 sm:flex-initial px-6 py-3.5 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-500 hover:from-emerald-300 hover:to-teal-400 text-slate-950 font-black text-sm shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-5 h-5" /> Concludi Partita & Aggiorna Stats
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Scheda inserimento stats per singola squadra nella partita
function TeamScoreSheet({
  teamTitle,
  accentColor,
  teamPlayers,
  statsMap,
  mvpId,
  onUpdateStat,
  onRatingChange,
  onSetMvp
}) {
  const borderClass = accentColor === 'emerald' ? 'border-emerald-500/30' : 'border-cyan-500/30';
  const titleClass = accentColor === 'emerald' ? 'text-emerald-400' : 'text-cyan-400';

  return (
    <div className={`bg-slate-900/90 border ${borderClass} rounded-2xl p-4 sm:p-5 space-y-4`}>
      <h3 className={`text-base font-black uppercase tracking-wide ${titleClass}`}>
        {teamTitle}
      </h3>

      <div className="space-y-3">
        {teamPlayers.map((player) => {
          const st = statsMap[player.id] || { goals: 0, assists: 0, saves: 0, rating: 6.0 };
          const isMvp = mvpId === player.id;

          return (
            <div
              key={player.id}
              className={`p-3.5 rounded-xl border transition-all ${
                isMvp
                  ? 'bg-amber-950/25 border-amber-400/60 shadow-md shadow-amber-500/10'
                  : 'bg-slate-950/80 border-slate-800'
              }`}
            >
              {/* Riga superiore: Nome + Ruolo + Selettore MVP + Voto */}
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                    {player.role}
                  </span>
                  <span className="font-bold text-white text-sm truncate">{player.name}</span>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onSetMvp(player.id)}
                    title="Imposta come MVP della partita"
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition-colors ${
                      isMvp
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-slate-800 text-slate-400 hover:text-amber-300'
                    }`}
                  >
                    <Trophy className="w-3.5 h-3.5" />
                    {isMvp ? 'MVP' : 'MVP?'}
                  </button>

                  <div className="flex items-center gap-1 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1">
                    <span className="text-[10px] text-slate-400 font-bold">VOTO</span>
                    <input
                      type="number"
                      step="0.1"
                      min="4"
                      max="10"
                      value={st.rating}
                      onChange={(e) => onRatingChange(player.id, e.target.value)}
                      className="w-11 bg-transparent text-right font-black text-sm text-emerald-400 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Contatori Gol, Assist, Parate */}
              <div className="grid grid-cols-3 gap-2">
                <CounterBox
                  label="Gol"
                  value={st.goals}
                  color="text-rose-400"
                  onDec={() => onUpdateStat(player.id, 'goals', -1)}
                  onInc={() => onUpdateStat(player.id, 'goals', 1)}
                />
                <CounterBox
                  label="Assist"
                  value={st.assists}
                  color="text-sky-400"
                  onDec={() => onUpdateStat(player.id, 'assists', -1)}
                  onInc={() => onUpdateStat(player.id, 'assists', 1)}
                />
                <CounterBox
                  label="Parate"
                  value={st.saves}
                  color="text-amber-400"
                  onDec={() => onUpdateStat(player.id, 'saves', -1)}
                  onInc={() => onUpdateStat(player.id, 'saves', 1)}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function CounterBox({ label, value, color, onDec, onInc }) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-lg p-2 flex flex-col items-center">
      <span className="text-[10px] uppercase font-bold text-slate-400 mb-1">{label}</span>
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={onDec}
          className="w-6 h-6 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold flex items-center justify-center active:scale-90"
        >
          -
        </button>
        <span className={`font-black text-base w-5 text-center ${color}`}>{value}</span>
        <button
          type="button"
          onClick={onInc}
          className="w-6 h-6 rounded-md bg-slate-800 hover:bg-slate-700 text-white font-bold flex items-center justify-center active:scale-90"
        >
          +
        </button>
      </div>
    </div>
  );
}

// ============================================================================
// 4. STORICO PARTITE GIOCATE
// ============================================================================
function MatchesHistoryView({ matches, players, onNewMatch }) {
  const [expandedId, setExpandedId] = useState(matches[0]?.id || null);

  if (matches.length === 0) {
    return (
      <EmptyState
        title="Nessuna partita in archivio"
        description="Registra la prima sfida di calcetto per iniziare a tracciare gol, assist, parate e voti."
        actionLabel="Organizza Prima Partita"
        onAction={onNewMatch}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-black text-white">Archivio Partite ({matches.length})</h2>
        <button
          onClick={onNewMatch}
          className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Nuova Partita
        </button>
      </div>

      <div className="space-y-4">
        {matches.map((match) => {
          const isOpen = expandedId === match.id;
          const mvp = players.find((p) => p.id === match.mvpId);
          const teamAPerfs = match.performances.filter((p) => p.team === 'A');
          const teamBPerfs = match.performances.filter((p) => p.team === 'B');

          return (
            <div
              key={match.id}
              className="bg-slate-900/90 border border-slate-800 rounded-2xl overflow-hidden"
            >
              {/* Header cliccabile */}
              <div
                onClick={() => setExpandedId(isOpen ? null : match.id)}
                className="p-5 cursor-pointer hover:bg-slate-800/40 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <div className="text-xs text-slate-400 font-medium mb-1">
                    {match.date} • {match.title}
                  </div>
                  <div className="flex items-center gap-3 text-lg sm:text-xl font-black text-white">
                    <span>{match.teamAName}</span>
                    <span className="px-3.5 py-1 rounded-xl bg-slate-950 border border-slate-800 text-emerald-400 font-mono">
                      {match.scoreA} - {match.scoreB}
                    </span>
                    <span>{match.teamBName}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3 self-start sm:self-center">
                  {mvp && (
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-bold">
                      <Trophy className="w-4 h-4 text-amber-400" />
                      MVP: {mvp.name}
                    </div>
                  )}
                  <ChevronDown
                    className={`w-5 h-5 text-slate-400 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </div>
              </div>

              {/* Tabellino dettagliato */}
              {isOpen && (
                <div className="border-t border-slate-800 p-5 bg-slate-950/50 grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <MatchTeamTable
                    title={match.teamAName}
                    perfs={teamAPerfs}
                    players={players}
                    mvpId={match.mvpId}
                  />
                  <MatchTeamTable
                    title={match.teamBName}
                    perfs={teamBPerfs}
                    players={players}
                    mvpId={match.mvpId}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function MatchTeamTable({ title, perfs, players, mvpId }) {
  return (
    <div>
      <h4 className="text-xs font-black uppercase tracking-wider text-slate-400 mb-2.5">{title}</h4>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-800 text-slate-400">
              <th className="py-2">Giocatore</th>
              <th className="py-2 text-center">Gol</th>
              <th className="py-2 text-center">Ass</th>
              <th className="py-2 text-center">Par</th>
              <th className="py-2 text-center">Voto</th>
              <th className="py-2 text-right">OVR / Valore</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {perfs.map((perf) => {
              const pl = players.find((p) => p.id === perf.playerId);
              const isMvp = perf.playerId === mvpId;
              return (
                <tr key={perf.playerId} className={isMvp ? 'bg-amber-500/10' : ''}>
                  <td className="py-2.5 font-bold text-white flex items-center gap-1.5">
                    {pl ? pl.name : 'Giocatore rimosso'}
                    {isMvp && <Trophy className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
                  </td>
                  <td className="py-2.5 text-center font-bold text-rose-400">{perf.goals}</td>
                  <td className="py-2.5 text-center font-bold text-sky-400">{perf.assists}</td>
                  <td className="py-2.5 text-center font-bold text-amber-400">{perf.saves}</td>
                  <td className="py-2.5 text-center font-black text-emerald-400">{perf.rating}</td>
                  <td className="py-2.5 text-right font-mono">
                    {perf.ovrDelta !== undefined && (
                      <span
                        className={`font-bold ${
                          perf.ovrDelta > 0
                            ? 'text-emerald-400'
                            : perf.ovrDelta < 0
                            ? 'text-rose-400'
                            : 'text-slate-400'
                        }`}
                      >
                        {perf.ovrDelta > 0 ? `+${perf.ovrDelta}` : perf.ovrDelta} OVR
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ============================================================================
// 5. CLASSIFICA GENERALE (LEADERBOARD)
// ============================================================================
function LeaderboardView({ players, onSelectPlayer }) {
  const [sortBy, setSortBy] = useState('ovr'); // ovr | value | rating | goals | assists | saves | mvps

  const sortedPlayers = useMemo(() => {
    return [...players].sort((a, b) => {
      const avgA = a.matchesPlayed > 0 ? a.ratingSum / a.matchesPlayed : 0;
      const avgB = b.matchesPlayed > 0 ? b.ratingSum / b.matchesPlayed : 0;

      switch (sortBy) {
        case 'value':
          return b.value - a.value;
        case 'rating':
          return avgB - avgA;
        case 'goals':
          return b.goals - a.goals;
        case 'assists':
          return b.assists - a.assists;
        case 'saves':
          return b.saves - a.saves;
        case 'mvps':
          return b.mvps - a.mvps;
        case 'ovr':
        default:
          return b.ovr - a.ovr || b.value - a.value;
      }
    });
  }, [players, sortBy]);

  const top3 = sortedPlayers.slice(0, 3);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-white flex items-center gap-2">
            <Trophy className="w-6 h-6 text-amber-400" /> Classifica Generale Lega
          </h2>
          <p className="text-xs text-slate-400">
            Aggiornata automaticamente al termine di ogni partita.
          </p>
        </div>

        {/* Selettore ordinamento */}
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'ovr', label: 'Overall' },
            { id: 'value', label: 'Valore €' },
            { id: 'rating', label: 'Voto Medio' },
            { id: 'goals', label: 'Gol' },
            { id: 'assists', label: 'Assist' },
            { id: 'saves', label: 'Parate' },
            { id: 'mvps', label: 'MVP' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSortBy(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                sortBy === tab.id
                  ? 'bg-emerald-500 text-slate-950'
                  : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* PODIO TOP 3 */}
      {top3.length >= 3 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          {/* 2° Posto */}
          <PodiumCard player={top3[1]} rank={2} onClick={() => onSelectPlayer(top3[1])} />
          {/* 1° Posto */}
          <PodiumCard player={top3[0]} rank={1} onClick={() => onSelectPlayer(top3[0])} />
          {/* 3° Posto */}
          <PodiumCard player={top3[2]} rank={3} onClick={() => onSelectPlayer(top3[2])} />
        </div>
      )}

      {/* TABELLA COMPLETA */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-slate-950/80 border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                <th className="py-3.5 px-4">#</th>
                <th className="py-3.5 px-4">Giocatore</th>
                <th className="py-3.5 px-3 text-center">OVR</th>
                <th className="py-3.5 px-3 text-right">Valore</th>
                <th className="py-3.5 px-3 text-center">PG</th>
                <th className="py-3.5 px-3 text-center">Gol</th>
                <th className="py-3.5 px-3 text-center">Assist</th>
                <th className="py-3.5 px-3 text-center">Parate</th>
                <th className="py-3.5 px-3 text-center">MVP</th>
                <th className="py-3.5 px-4 text-center">Media Voto</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {sortedPlayers.map((player, index) => {
                const avg =
                  player.matchesPlayed > 0
                    ? (player.ratingSum / player.matchesPlayed).toFixed(2)
                    : '-';
                const valueDiff = player.value - INITIAL_VALUE;

                return (
                  <tr
                    key={player.id}
                    onClick={() => onSelectPlayer(player)}
                    className="hover:bg-slate-800/50 cursor-pointer transition-colors"
                  >
                    <td className="py-3.5 px-4 font-black text-slate-400">
                      {index === 0 ? (
                        <span className="text-amber-400">1°</span>
                      ) : index === 1 ? (
                        <span className="text-slate-300">2°</span>
                      ) : index === 2 ? (
                        <span className="text-amber-600">3°</span>
                      ) : (
                        `${index + 1}°`
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-slate-800 flex items-center justify-center font-black text-xs text-white shrink-0">
                          {getInitials(player.name)}
                        </div>
                        <div>
                          <div className="font-bold text-white">{player.name}</div>
                          <div className="text-[11px] text-slate-400">
                            {ROLES[player.role]?.label}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-3 text-center">
                      <span className="inline-block px-2.5 py-1 rounded-lg bg-slate-800 font-black text-amber-400">
                        {player.ovr}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono">
                      <div className="font-bold text-white">{formatCurrency(player.value)}</div>
                      {valueDiff !== 0 && (
                        <div
                          className={`text-[10px] font-bold ${
                            valueDiff > 0 ? 'text-emerald-400' : 'text-rose-400'
                          }`}
                        >
                          {valueDiff > 0 ? '+' : ''}
                          {formatCompactCurrency(valueDiff)}
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-3 text-center text-slate-300 font-semibold">
                      {player.matchesPlayed}
                    </td>
                    <td className="py-3.5 px-3 text-center font-bold text-rose-400">
                      {player.goals}
                    </td>
                    <td className="py-3.5 px-3 text-center font-bold text-sky-400">
                      {player.assists}
                    </td>
                    <td className="py-3.5 px-3 text-center font-bold text-amber-400">
                      {player.saves}
                    </td>
                    <td className="py-3.5 px-3 text-center">
                      {player.mvps > 0 ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold">
                          <Trophy className="w-3 h-3" /> {player.mvps}
                        </span>
                      ) : (
                        <span className="text-slate-600">-</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-center font-black text-emerald-400">{avg}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function PodiumCard({ player, rank, onClick }) {
  const styles = {
    1: {
      height: 'md:order-2 md:pb-8',
      border: 'border-amber-400/70 bg-gradient-to-b from-amber-500/20 to-slate-900',
      badge: 'bg-amber-400 text-slate-950',
      label: '1° CLASSIFICATO'
    },
    2: {
      height: 'md:order-1',
      border: 'border-slate-400/50 bg-gradient-to-b from-slate-500/15 to-slate-900',
      badge: 'bg-slate-300 text-slate-950',
      label: '2° CLASSIFICATO'
    },
    3: {
      height: 'md:order-3',
      border: 'border-amber-700/50 bg-gradient-to-b from-amber-700/15 to-slate-900',
      badge: 'bg-amber-600 text-white',
      label: '3° CLASSIFICATO'
    }
  }[rank];

  const avg =
    player.matchesPlayed > 0 ? (player.ratingSum / player.matchesPlayed).toFixed(1) : '-';

  return (
    <div
      onClick={onClick}
      className={`${styles.height} ${styles.border} border rounded-3xl p-5 cursor-pointer hover:-translate-y-1 transition-all shadow-xl text-center`}
    >
      <span
        className={`inline-block px-3 py-1 rounded-full text-[10px] font-black tracking-wider mb-3 ${styles.badge}`}
      >
        {styles.label}
      </span>
      <div className="w-16 h-16 mx-auto rounded-2xl bg-slate-950/80 border border-white/10 flex items-center justify-center text-xl font-black text-white mb-2">
        {getInitials(player.name)}
      </div>
      <h3 className="text-lg font-black text-white truncate">{player.name}</h3>
      <div className="text-xs text-slate-400 mb-3">
        OVR <span className="text-amber-400 font-black">{player.ovr}</span> •{' '}
        {formatCurrency(player.value)}
      </div>
      <div className="grid grid-cols-3 gap-2 pt-3 border-t border-white/10 text-xs">
        <div>
          <span className="text-slate-400 block text-[10px]">GOL</span>
          <span className="font-black text-white">{player.goals}</span>
        </div>
        <div>
          <span className="text-slate-400 block text-[10px]">MVP</span>
          <span className="font-black text-amber-400">{player.mvps}</span>
        </div>
        <div>
          <span className="text-slate-400 block text-[10px]">MEDIA</span>
          <span className="font-black text-emerald-400">{avg}</span>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// MODALE SCHEDA DETTAGLIATA GIOCATORE
// ============================================================================
function PlayerDetailModal({ player, onClose, onDelete }) {
  const tier = getCardTier(player.ovr);
  const avgRating =
    player.matchesPlayed > 0 ? (player.ratingSum / player.matchesPlayed).toFixed(2) : 'N/D';
  const ovrGrowth = player.ovr - INITIAL_OVR;
  const valGrowth = player.value - INITIAL_VALUE;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl">
        {/* Header Card */}
        <div className={`p-6 ${tier.bg} border-b border-white/10 relative`}>
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-xl bg-black/30 hover:bg-black/50 text-white"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-2xl bg-slate-950/70 border border-white/20 flex flex-col items-center justify-center">
              <span className={`text-3xl font-black leading-none ${tier.accent}`}>{player.ovr}</span>
              <span className="text-[11px] font-bold text-slate-300 mt-1">{player.role}</span>
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-black/40 text-amber-300">
                {tier.name}
              </span>
              <h2 className="text-2xl font-black text-white mt-1">{player.name}</h2>
              <p className="text-sm text-slate-200 font-semibold">
                Valore attuale: {formatCurrency(player.value)}
              </p>
            </div>
          </div>
        </div>

        {/* Body Statistiche */}
        <div className="p-6 space-y-5">
          {/* Crescita rispetto all'inizio (60 OVR / €500k) */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-3.5">
              <div className="text-xs text-slate-400">Variazione Overall (da 60)</div>
              <div
                className={`text-xl font-black mt-0.5 ${
                  ovrGrowth >= 0 ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {ovrGrowth >= 0 ? `+${ovrGrowth}` : ovrGrowth} OVR
              </div>
            </div>
            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-3.5">
              <div className="text-xs text-slate-400">Plusvalenza (da €500k)</div>
              <div
                className={`text-xl font-black mt-0.5 ${
                  valGrowth >= 0 ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {valGrowth >= 0 ? '+' : ''}
                {formatCurrency(valGrowth)}
              </div>
            </div>
          </div>

          {/* Statistiche Cumulative */}
          <div className="grid grid-cols-3 gap-2.5 text-center">
            <MiniStat label="Partite" value={player.matchesPlayed} />
            <MiniStat label="Vittorie" value={player.wins} />
            <MiniStat label="Voto Medio" value={avgRating} highlight />
            <MiniStat label="Gol Segnati" value={player.goals} />
            <MiniStat label="Assist" value={player.assists} />
            <MiniStat label="Parate" value={player.saves} />
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-slate-800">
            <button
              onClick={onDelete}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-950/50 hover:bg-rose-900/60 border border-rose-500/30 text-rose-300 text-xs font-bold"
            >
              <Trash2 className="w-4 h-4" /> Elimina Giocatore
            </button>

            <button
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold"
            >
              Chiudi Scheda
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function MiniStat({ label, value, highlight }) {
  return (
    <div className="bg-slate-950/80 border border-slate-800/80 rounded-xl p-2.5">
      <div className="text-[11px] text-slate-400">{label}</div>
      <div className={`text-lg font-black ${highlight ? 'text-emerald-400' : 'text-white'}`}>
        {value}
      </div>
    </div>
  );
}

function EmptyState({ title, description, actionLabel, onAction }) {
  return (
    <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-10 text-center space-y-4">
      <div className="w-14 h-14 mx-auto rounded-2xl bg-slate-800 flex items-center justify-center text-emerald-400">
        <Trophy className="w-7 h-7" />
      </div>
      <div className="max-w-md mx-auto space-y-1">
        <h3 className="text-lg font-bold text-white">{title}</h3>
        <p className="text-sm text-slate-400">{description}</p>
      </div>
      {actionLabel && (
        <button
          onClick={onAction}
          className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
```
