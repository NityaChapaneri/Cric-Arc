import { useEffect, useState } from 'react'
import './App.css'

interface Team {
  id: string
  name: string
  runs: number
  wickets: number
  overs: number
  balls: number
}

interface Match {
  id: string
  name: string
  team1: Team
  team2: Team
  status: 'upcoming' | 'live' | 'completed'
  winner: string
  createdAt: string
}

interface Player {
  id: string
  name: string
  team: string
  runs: number
  wickets: number
  catches: number
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [isDarkMode, setIsDarkMode] = useState(false)
  const [matches, setMatches] = useState<Match[]>(() => {
    try {
      const stored = localStorage.getItem('cricArc_matches')
      return stored ? JSON.parse(stored) : []
    } catch {
      return []
    }
  })

  const [players, setPlayers] = useState<Player[]>(() => {
    try {
      const stored = localStorage.getItem('cricArc_players')
      if (stored) return JSON.parse(stored)
    } catch {
      // ignore
    }
    return [
      { id: 'p1', name: 'Virat Kohli', team: 'Team A', runs: 850, wickets: 0, catches: 6 },
      { id: 'p2', name: 'Jasprit Bumrah', team: 'Team B', runs: 45, wickets: 26, catches: 2 },
      { id: 'p3', name: 'MS Dhoni', team: 'Team C', runs: 420, wickets: 3, catches: 14 },
      { id: 'p4', name: 'Babar Azam', team: 'Team A', runs: 790, wickets: 0, catches: 4 },
      { id: 'p5', name: 'Ravindra Jadeja', team: 'Team B', runs: 320, wickets: 22, catches: 11 }
    ]
  })

  const [selectedBatsman1, setSelectedBatsman1] = useState('')
  const [selectedBowler1, setSelectedBowler1] = useState('')
  const [selectedFielder1, setSelectedFielder1] = useState('')

  const [selectedBatsman2, setSelectedBatsman2] = useState('')
  const [selectedBowler2, setSelectedBowler2] = useState('')
  const [selectedFielder2, setSelectedFielder2] = useState('')

  const [team1PlayersInput, setTeam1PlayersInput] = useState('')
  const [team2PlayersInput, setTeam2PlayersInput] = useState('')

  const [showMatchForm, setShowMatchForm] = useState(false)
  const [selectedMatch, setSelectedMatch] = useState<string | null>(null)
  const [activeSection, setActiveSection] = useState('matches')
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  const [authModalOpen, setAuthModalOpen] = useState(false)
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login')
  const [authEmail, setAuthEmail] = useState('')
  const [authPassword, setAuthPassword] = useState('')
  const [authUsername, setAuthUsername] = useState('')
  const [authError, setAuthError] = useState('')

  // Form states
  const [team1Name, setTeam1Name] = useState('')
  const [team2Name, setTeam2Name] = useState('')
  const [matchName, setMatchName] = useState('')

  const navigationItems = [
    { id: 'matches', label: 'Matches' },
    { id: 'leaderboard', label: 'Leaderboard' },
    { id: 'stats', label: 'Statistics' }
  ]

  const createMatch = () => {
    if (!team1Name.trim() || !team2Name.trim() || !matchName.trim()) {
      alert('Please fill all fields')
      return
    }

    const newMatch: Match = {
      id: Date.now().toString(),
      name: matchName,
      team1: { id: '1', name: team1Name, runs: 0, wickets: 0, overs: 0, balls: 0 },
      team2: { id: '2', name: team2Name, runs: 0, wickets: 0, overs: 0, balls: 0 },
      status: 'upcoming',
      winner: '',
      createdAt: new Date().toLocaleDateString()
    }

    const team1Players = team1PlayersInput
      .split(',')
      .map((name) => name.trim())
      .filter(Boolean)

    const team2Players = team2PlayersInput
      .split(',')
      .map((name) => name.trim())
      .filter(Boolean)

    const existingPlayerNames = new Set(players.map((p) => p.name.toLowerCase()))

    const newPlayers: Player[] = []

    team1Players.forEach((name, index) => {
      if (!existingPlayerNames.has(name.toLowerCase())) {
        const player: Player = {
          id: `p-${Date.now()}-${index}-1`,
          name,
          team: team1Name,
          runs: 0,
          wickets: 0,
          catches: 0
        }
        newPlayers.push(player)
        existingPlayerNames.add(name.toLowerCase())
      }
    })

    team2Players.forEach((name, index) => {
      if (!existingPlayerNames.has(name.toLowerCase())) {
        const player: Player = {
          id: `p-${Date.now()}-${index}-2`,
          name,
          team: team2Name,
          runs: 0,
          wickets: 0,
          catches: 0
        }
        newPlayers.push(player)
        existingPlayerNames.add(name.toLowerCase())
      }
    })

    setPlayers((prev) => [...prev, ...newPlayers])

    setMatches([...matches, newMatch])
    // automatically open the newly created match so the user can start scoring
    setSelectedMatch(newMatch.id)
    setActiveSection('matches')
    setTeam1Name('')
    setTeam2Name('')
    setMatchName('')
    setTeam1PlayersInput('')
    setTeam2PlayersInput('')
    setShowMatchForm(false)
  }

  const updateScore = (
    matchId: string,
    teamId: string,
    runs: number,
    wickets: number = 0,
    batsmanId?: string,
    bowlerId?: string
  ) => {
    setMatches(
      matches.map((match) => {
        if (match.id === matchId) {
          const teamKey = teamId === '1' ? 'team1' : 'team2'
          const currentTeam = match[teamKey]
          const newRuns = Math.max(0, currentTeam.runs + runs)
          const newWickets = Math.max(0, Math.min(currentTeam.wickets + wickets, 10))
          const newBalls = currentTeam.balls + 1
          const newOvers = Math.floor(newBalls / 6)

          return {
            ...match,
            [teamKey]: {
              ...currentTeam,
              runs: newRuns,
              wickets: newWickets,
              balls: newBalls,
              overs: newOvers
            },
            status: 'live' as const
          }
        }
        return match
      })
    )

    if (batsmanId && runs > 0) {
      setPlayers((prev) =>
        prev.map((p) => (p.id === batsmanId ? { ...p, runs: p.runs + runs } : p))
      )
    }

    if (bowlerId && wickets > 0) {
      setPlayers((prev) =>
        prev.map((p) => (p.id === bowlerId ? { ...p, wickets: p.wickets + wickets } : p))
      )
    }
  }

  const addCatch = (playerId: string) => {
    setPlayers((prev) =>
      prev.map((p) => (p.id === playerId ? { ...p, catches: p.catches + 1 } : p))
    )
  }

  const isEmailValid = (email: string) => {
    return /^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/.test(email)
  }

  const openAuthModal = (mode: 'login' | 'signup') => {
    setAuthMode(mode)
    setAuthError('')
    setAuthEmail('')
    setAuthPassword('')
    setAuthUsername('')
    setAuthModalOpen(true)
  }

  const handleAuthSubmit = () => {
    if (!isEmailValid(authEmail)) {
      setAuthError('Please enter a valid email address.')
      return
    }

    if (authPassword.length < 6) {
      setAuthError('Password must be at least 6 characters long.')
      return
    }

    if (authMode === 'signup' && authUsername.trim().length < 3) {
      setAuthError('Username must be at least 3 characters long.')
      return
    }

    // Mock authentication success.
    setIsAuthenticated(true)
    setAuthModalOpen(false)
  }

  const deleteMatch = (matchId: string) => {
    setMatches(matches.filter((m) => m.id !== matchId))
    if (selectedMatch === matchId) setSelectedMatch(null)
  }

  const endMatch = (matchId: string) => {
    setMatches(
      matches.map((match) => {
        if (match.id === matchId) {
          let winner = ''
          if (match.team1.runs > match.team2.runs) {
            winner = match.team1.name
          } else if (match.team2.runs > match.team1.runs) {
            winner = match.team2.name
          } else {
            winner = 'Tie'
          }
          return { ...match, status: 'completed' as const, winner }
        }
        return match
      })
    )
  }

  const toggleDarkMode = () => setIsDarkMode(!isDarkMode)

  const topBatsmen = [...players]
    .sort((a, b) => b.runs - a.runs)
    .slice(0, 5)

  const topBowlers = [...players]
    .sort((a, b) => b.wickets - a.wickets)
    .slice(0, 5)

  const topFielders = [...players]
    .sort((a, b) => b.catches - a.catches)
    .slice(0, 5)

  useEffect(() => {
    localStorage.setItem('cricArc_matches', JSON.stringify(matches))
  }, [matches])

  useEffect(() => {
    localStorage.setItem('cricArc_players', JSON.stringify(players))
  }, [players])

  const currentMatch = matches.find((m) => m.id === selectedMatch)

  const team1Players = currentMatch ? players.filter((p) => p.team === currentMatch.team1.name) : []
  const team2Players = currentMatch ? players.filter((p) => p.team === currentMatch.team2.name) : []

  useEffect(() => {
    if (!currentMatch) return

    const team1Players = players.filter((p) => p.team === currentMatch.team1.name)
    const team2Players = players.filter((p) => p.team === currentMatch.team2.name)

    if (team1Players.length > 0 && !team1Players.some((p) => p.id === selectedBatsman1)) {
      setSelectedBatsman1(team1Players[0].id)
    }
    if (team1Players.length > 0 && !team1Players.some((p) => p.id === selectedBowler1)) {
      setSelectedBowler1(team1Players[0].id)
    }
    if (team1Players.length > 0 && !team1Players.some((p) => p.id === selectedFielder1)) {
      setSelectedFielder1(team1Players[0].id)
    }

    if (team2Players.length > 0 && !team2Players.some((p) => p.id === selectedBatsman2)) {
      setSelectedBatsman2(team2Players[0].id)
    }
    if (team2Players.length > 0 && !team2Players.some((p) => p.id === selectedBowler2)) {
      setSelectedBowler2(team2Players[0].id)
    }
    if (team2Players.length > 0 && !team2Players.some((p) => p.id === selectedFielder2)) {
      setSelectedFielder2(team2Players[0].id)
    }
  }, [currentMatch, players])

  return (
    <div className={`app ${isDarkMode ? 'dark-mode' : 'light-mode'}`}>
      {/* Navigation Bar */}
      <header className="header">
        <div className="container">
          <div className="navbar">
            <div className="logo">
              <h1>🏏 Cric-Arc</h1>
            </div>

            {/* Mobile Menu Toggle */}
            
            {/* Navigation Menu */}
            <nav className={`nav-menu ${menuOpen ? 'active' : ''}`}>
              {navigationItems.map((item) => (
                <button
                  key={item.id}
                  className={`nav-link ${activeSection === item.id ? 'active' : ''}`}
                  onClick={() => {
                    setActiveSection(item.id)
                    setMenuOpen(false)
                  }}
                >
                  {item.label}
                </button>
              ))}
            </nav>

            {/* Dark Mode Toggle */}
            <button className="theme-toggle" onClick={toggleDarkMode} aria-label="Toggle theme">
              {isDarkMode ? '☀️' : '🌙'}
            </button>

            <div className="auth-actions">
              {isAuthenticated ? (
                <button
                  className="logout-button"
                  onClick={() => setIsAuthenticated(false)}
                >
                  Logout
                </button>
              ) : (
                <>
                  <button
                    className="auth-button"
                    onClick={() => openAuthModal('login')}
                  >
                    Login
                  </button>
                  <button
                    className="auth-button signup"
                    onClick={() => openAuthModal('signup')}
                  >
                    Sign Up
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="hero">
        <div className="container">
          <div className="hero-content">
            <h2 className="hero-title">Welcome to Cric-Arc</h2>
            <p className="hero-motto">"Every run counts, every wicket matters"</p>
            <p className="hero-description">
              Track live cricket matches, manage teams, and keep score with ease
            </p>
            <button
              className="cta-button"
              onClick={() => {
                setShowMatchForm(true)
                setActiveSection('matches')
              }}
            >
              Create a Match →
            </button>
          </div>
        </div>
      </section>

      {/* Matches Section */}
      {activeSection === 'matches' && (
        <section className="matches-section">
          <div className="container">
            <div className="section-header">
              <h2 className="section-title">Cricket Matches</h2>
              <button
                className="primary-button"
                onClick={() => setShowMatchForm(!showMatchForm)}
              >
                {showMatchForm ? 'Cancel' : '+ New Match'}
              </button>
            </div>

            {/* Create Match Form */}
            {showMatchForm && (
              <div className="match-form">
                <h3>Create New Match</h3>
                <div className="form-group">
                  <label>Match Name</label>
                  <input
                    type="text"
                    placeholder="e.g., IPL 2026 - Final"
                    value={matchName}
                    onChange={(e) => setMatchName(e.target.value)}
                  />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Team 1</label>
                    <input
                      type="text"
                      placeholder="Team Name"
                      value={team1Name}
                      onChange={(e) => setTeam1Name(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label>Team 2</label>
                    <input
                      type="text"
                      placeholder="Team Name"
                      value={team2Name}
                      onChange={(e) => setTeam2Name(e.target.value)}
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Team 1 Players (comma-separated)</label>
                    <input
                      type="text"
                      placeholder="e.g., Virat Kohli, Rohit Sharma"
                      value={team1PlayersInput}
                      onChange={(e) => setTeam1PlayersInput(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label>Team 2 Players (comma-separated)</label>
                    <input
                      type="text"
                      placeholder="e.g., Bumrah, Jadeja"
                      value={team2PlayersInput}
                      onChange={(e) => setTeam2PlayersInput(e.target.value)}
                    />
                  </div>
                </div>

                <button className="submit-button" onClick={createMatch}>
                  Create Match
                </button>
              </div>
            )}

            {/* Matches List */}
            {matches.length === 0 ? (
              <div className="empty-state">
                <p>📋 No matches created yet. Start by creating your first match!</p>
              </div>
            ) : (
              <div className="matches-grid">
                {matches.map((match) => (
                  <div
                    key={match.id}
                    className={`match-card ${match.status === 'live' ? 'live' : ''}`}
                  >
                    <div className="match-header">
                      <h3>{match.name}</h3>
                      <span className={`status-badge ${match.status}`}>{match.status.toUpperCase()}</span>
                    </div>
                    <div className="match-content">
                      <div className="team-score">
                        <div className="team-info">
                          <p className="team-name">{match.team1.name}</p>
                          <p className="team-score-text">
                            {match.team1.runs}/{match.team1.wickets} ({match.team1.overs}.{match.team1.balls % 6})
                          </p>
                        </div>
                      </div>
                      <div className="vs-text">VS</div>
                      <div className="team-score">
                        <div className="team-info">
                          <p className="team-name">{match.team2.name}</p>
                          <p className="team-score-text">
                            {match.team2.runs}/{match.team2.wickets} ({match.team2.overs}.{match.team2.balls % 6})
                          </p>
                        </div>
                      </div>
                    </div>

                    {match.status === 'completed' && (
                      <div className="winner-info">
                        🏆 Winner: <strong>{match.winner}</strong>
                      </div>
                    )}

                    <div className="match-actions">
                      <button
                        className="view-button"
                        onClick={() => setSelectedMatch(match.id)}
                      >
                        View Details
                      </button>
                      <button
                        className="delete-button"
                        onClick={() => deleteMatch(match.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Match Details / Scoreboard */}
      {selectedMatch && currentMatch && (
        <section className="scoreboard-section">
          <div className="container">
            <button className="back-button" onClick={() => setSelectedMatch(null)}>
              ← Back to Matches
            </button>

            <div className="scoreboard">
              <h2 className="scoreboard-title">{currentMatch.name}</h2>

              <div className="scoreboard-grid">
                {/* Team 1 */}
                <div className="team-scoreboard">
                  <div className="team-header">{currentMatch.team1.name}</div>
                  <div className="score-display">
                    <div className="big-score">{currentMatch.team1.runs}</div>
                    <div className="score-details">
                      <p>Wickets: {currentMatch.team1.wickets}/10</p>
                      <p>Overs: {currentMatch.team1.overs}.{currentMatch.team1.balls % 6}</p>
                    </div>
                  </div>

                  {currentMatch.status !== 'completed' && (
                    <div className="score-controls">
                      <div className="player-selection">
                        <label>Batsman</label>
                        <select
                          value={selectedBatsman1}
                          onChange={(e) => setSelectedBatsman1(e.target.value)}
                        >
                          {team1Players.map((p) => (
                            <option key={p.id} value={p.id}>{p.name}</option>
                          ))}
                        </select>
                      </div>

                      <div className="player-selection">
                        <label>Bowler</label>
                        <select
                          value={selectedBowler1}
                          onChange={(e) => setSelectedBowler1(e.target.value)}
                        >
                          {team1Players.map((p) => (
                            <option key={p.id} value={p.id}>{p.name}</option>
                          ))}
                        </select>
                      </div>

                      <div className="player-selection" style={{ marginBottom: '0.8rem' }}>
                        <label>Fielder</label>
                        <select
                          value={selectedFielder1}
                          onChange={(e) => setSelectedFielder1(e.target.value)}
                        >
                          {team1Players.map((p) => (
                            <option key={p.id} value={p.id}>{p.name}</option>
                          ))}
                        </select>
                        <button
                          className="run-button"
                          onClick={() => addCatch(selectedFielder1)}
                          style={{ marginLeft: '0.5rem', padding: '0.5rem 0.8rem', fontWeight: 600 }}
                        >
                          + Catch
                        </button>
                      </div>

                      <label>Add Runs:</label>
                      <div className="button-group">
                        {[0, 1, 2, 3, 4, 6].map((runs) => (
                          <button
                            key={runs}
                            className="run-button"
                            onClick={() => updateScore(currentMatch.id, '1', runs, 0, selectedBatsman1, selectedBowler1)}
                          >
                            +{runs}
                          </button>
                        ))}
                      </div>
                      <label style={{ marginTop: '1rem' }}>Add Wicket:</label>
                      <button
                        className="wicket-button"
                        onClick={() => updateScore(currentMatch.id, '1', 0, 1, selectedBatsman1, selectedBowler1)}
                      >
                        + Wicket
                      </button>
                    </div>
                  )}
                </div>

                {/* Team 2 */}
                <div className="team-scoreboard">
                  <div className="team-header">{currentMatch.team2.name}</div>
                  <div className="score-display">
                    <div className="big-score">{currentMatch.team2.runs}</div>
                    <div className="score-details">
                      <p>Wickets: {currentMatch.team2.wickets}/10</p>
                      <p>Overs: {currentMatch.team2.overs}.{currentMatch.team2.balls % 6}</p>
                    </div>
                  </div>

                  {currentMatch.status !== 'completed' && (
                    <div className="score-controls">
                      <div className="player-selection">
                        <label>Batsman</label>
                        <select
                          value={selectedBatsman2}
                          onChange={(e) => setSelectedBatsman2(e.target.value)}
                        >
                          {team2Players.map((p) => (
                            <option key={p.id} value={p.id}>{p.name}</option>
                          ))}
                        </select>
                      </div>

                      <div className="player-selection">
                        <label>Bowler</label>
                        <select
                          value={selectedBowler2}
                          onChange={(e) => setSelectedBowler2(e.target.value)}
                        >
                          {team2Players.map((p) => (
                            <option key={p.id} value={p.id}>{p.name}</option>
                          ))}
                        </select>
                      </div>

                      <div className="player-selection" style={{ marginBottom: '0.8rem' }}>
                        <label>Fielder</label>
                        <select
                          value={selectedFielder2}
                          onChange={(e) => setSelectedFielder2(e.target.value)}
                        >
                          {team2Players.map((p) => (
                            <option key={p.id} value={p.id}>{p.name}</option>
                          ))}
                        </select>
                        <button
                          className="run-button"
                          onClick={() => addCatch(selectedFielder2)}
                          style={{ marginLeft: '0.5rem', padding: '0.5rem 0.8rem', fontWeight: 600 }}
                        >
                          + Catch
                        </button>
                      </div>

                      <label>Add Runs:</label>
                      <div className="button-group">
                        {[0, 1, 2, 3, 4, 6].map((runs) => (
                          <button
                            key={runs}
                            className="run-button"
                            onClick={() => updateScore(currentMatch.id, '2', runs, 0, selectedBatsman2, selectedBowler2)}
                          >
                            +{runs}
                          </button>
                        ))}
                      </div>
                      <label style={{ marginTop: '1rem' }}>Add Wicket:</label>
                      <button
                        className="wicket-button"
                        onClick={() => updateScore(currentMatch.id, '2', 0, 1, selectedBatsman2, selectedBowler2)}
                      >
                        + Wicket
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {currentMatch.status === 'live' && (
                <button className="end-match-button" onClick={() => endMatch(currentMatch.id)}>
                  End Match
                </button>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Leaderboard Section */}
      {activeSection === 'leaderboard' && (
        <section className="leaderboard-section">
          <div className="container">
            <h2 className="section-title">🏆 Leaderboard</h2>

            {matches.length === 0 ? (
              <div className="empty-state">
                <p>📊 No matches data available yet</p>
              </div>
            ) : (
              <>
                <div className="leaderboard-table">
                  <div className="table-header">
                    <div className="col">Team Name</div>
                    <div className="col">Matches</div>
                    <div className="col">Wins</div>
                    <div className="col">Total Runs</div>
                    <div className="col">Avg Score</div>
                  </div>
                  {Array.from(
                    new Map(
                      [
                        ...matches.flatMap((m) => [
                          { name: m.team1.name, runs: m.team1.runs, status: m.status },
                          { name: m.team2.name, runs: m.team2.runs, status: m.status }
                        ])
                      ].map((t) => [t.name, t])
                    ).values()
                  )
                    .sort((a, b) => b.runs - a.runs)
                    .map((team, idx) => (
                      <div key={idx} className="table-row">
                        <div className="col">{idx + 1}. {team.name}</div>
                        <div className="col">
                          {
                            matches.filter((m) => m.team1.name === team.name || m.team2.name === team.name)
                              .length
                          }
                        </div>
                        <div className="col">
                          {
                            matches.filter((m) => m.status === 'completed' && m.winner === team.name)
                              .length
                          }
                        </div>
                        <div className="col">{team.runs}</div>
                        <div className="col">
                          {Math.round(
                            team.runs /
                              Math.max(
                                1,
                                matches.filter((m) => m.team1.name === team.name || m.team2.name === team.name)
                                  .length
                              )
                          )}
                        </div>
                      </div>
                    ))}
                </div>

                <div className="top-performers">
                <div className="performer-card">
                  <h3>Top Batsman</h3>
                  {topBatsmen.map((player, idx) => (
                    <p key={player.id}>{idx + 1}. {player.name} ({player.team}) - {player.runs} runs</p>
                  ))}
                </div>

                <div className="performer-card">
                  <h3>Top Bowler</h3>
                  {topBowlers.map((player, idx) => (
                    <p key={player.id}>{idx + 1}. {player.name} ({player.team}) - {player.wickets} wickets</p>
                  ))}
                </div>

                <div className="performer-card">
                  <h3>Top Fielder</h3>
                  {topFielders.map((player, idx) => (
                    <p key={player.id}>{idx + 1}. {player.name} ({player.team}) - {player.catches} catches</p>
                  ))}
                </div>
              </div>
            </>
            )}
          </div>
        </section>
      )}

      {authModalOpen && (
        <div className="auth-modal-overlay" onClick={() => setAuthModalOpen(false)}>
          <div className="auth-modal" onClick={(e) => e.stopPropagation()}>
            <h2>{authMode === 'login' ? 'Login' : 'Sign Up'}</h2>

            {authError && <p className="auth-error">{authError}</p>}

            {authMode === 'signup' && (
              <div className="auth-form-group">
                <label>Username</label>
                <input
                  type="text"
                  placeholder="Enter username"
                  value={authUsername}
                  onChange={(e) => setAuthUsername(e.target.value)}
                />
              </div>
            )}

            <div className="auth-form-group">
              <label>Email</label>
              <input
                type="email"
                placeholder="you@example.com"
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
              />
            </div>

            <div className="auth-form-group">
              <label>Password</label>
              <input
                type="password"
                placeholder="6+ characters"
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
              />
            </div>

            <div className="auth-actions-modal">
              <button className="primary-button" onClick={handleAuthSubmit}>
                {authMode === 'login' ? 'Login' : 'Sign Up'}
              </button>
              <button
                className="secondary-button"
                onClick={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')}
              >
                Switch to {authMode === 'login' ? 'Sign Up' : 'Login'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Statistics Section */}
      {activeSection === 'stats' && (
        <section className="stats-section">
          <div className="container">
            <h2 className="section-title">📊 Statistics</h2>

            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon">🎯</div>
                <div className="stat-number">{matches.length}</div>
                <div className="stat-label">Total Matches</div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">▶️</div>
                <div className="stat-number">{matches.filter((m) => m.status === 'live').length}</div>
                <div className="stat-label">Live Matches</div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">✅</div>
                <div className="stat-number">{matches.filter((m) => m.status === 'completed').length}</div>
                <div className="stat-label">Completed</div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">🏏</div>
                <div className="stat-number">
                  {matches.reduce((acc, m) => acc + m.team1.runs + m.team2.runs, 0)}
                </div>
                <div className="stat-label">Total Runs</div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Footer */}
      
    </div>
  )
}

export default App
