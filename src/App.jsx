import { useEffect, useRef, useState } from 'react'
import './App.css'
import CHARACTERS from './characters.json'

const MAX_GUESSES = 6

const PATH_NAMES = {
  WARRIOR: 'Destruction',
  KNIGHT: 'Preservation',
  ROGUE: 'The Hunt',
  MAGE: 'Erudition',
  SHAMAN: 'Harmony',
  WARLOCK: 'Nihility',
  PRIEST: 'Abundance',
  MEMORY: 'Remembrance'
}

const ELEMENT_NAMES = {
  PHYSICAL: 'Physical',
  FIRE: 'Fire',
  ICE: 'Ice',
  THUNDER: 'Lightning',
  WIND: 'Wind',
  QUANTUM: 'Quantum',
  IMAGINARY: 'Imaginary'
}

function normalize(str) {
  return str.trim().toLowerCase()
}

function getPathName(path) {
  return PATH_NAMES[path] || path
}

function getElementName(element) {
  return ELEMENT_NAMES[element] || element
}

// Get today's date as a string (YYYY-MM-DD)
function getTodayDateString() {
  const today = new Date()
  return today.toISOString().split('T')[0]
}

// Generate a consistent daily character based on the date
function getDailyCharacter(dateString) {
  if (!CHARACTERS || CHARACTERS.length === 0) {
    return null
  }
  const charactersWithThemes = CHARACTERS.filter(char => char.youtubeId)
  if (charactersWithThemes.length === 0) {
    return null
  }
  
  // Create a simple hash from the date string
  let hash = 0
  for (let i = 0; i < dateString.length; i++) {
    hash = ((hash << 5) - hash) + dateString.charCodeAt(i)
    hash = hash & hash // Convert to 32bit integer
  }
  
  // Use absolute value and modulo to get a consistent index
  const idx = Math.abs(hash) % charactersWithThemes.length
  return charactersWithThemes[idx]
}

function pickRandomCharacter() {
  if (!CHARACTERS || CHARACTERS.length === 0) {
    return null
  }
  // Only pick characters that have a YouTube ID
  const charactersWithThemes = CHARACTERS.filter(char => char.youtubeId)
  if (charactersWithThemes.length === 0) {
    return null
  }
  const idx = Math.floor(Math.random() * charactersWithThemes.length)
  return charactersWithThemes[idx]
}

function CharacterDropdown({ value, onChange, onSelect, disabled, excludeNames }) {
  const [isOpen, setIsOpen] = useState(false)
  const [filteredChars, setFilteredChars] = useState(CHARACTERS)
  const dropdownRef = useRef(null)

  useEffect(() => {
    const searchTerm = normalize(value)
    const filtered = CHARACTERS.filter(char => {
      const matchesSearch = normalize(char.name).includes(searchTerm)
      const notGuessed = !excludeNames.includes(normalize(char.name))
      return matchesSearch && notGuessed
    })
    
    // Sort: prioritize names that start with the search term
    filtered.sort((a, b) => {
      const aName = normalize(a.name)
      const bName = normalize(b.name)
      const aStarts = aName.startsWith(searchTerm)
      const bStarts = bName.startsWith(searchTerm)
      
      if (aStarts && !bStarts) return -1
      if (!aStarts && bStarts) return 1
      
      // If both start with search term or both don't, sort alphabetically
      return aName.localeCompare(bName)
    })
    
    setFilteredChars(filtered)
  }, [value, excludeNames])

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  function handleSelect(char) {
    onSelect(char)
    setIsOpen(false)
  }

  return (
    <div className="character-dropdown" ref={dropdownRef}>
      <input
        type="text"
        value={value}
        onChange={(e) => {
          onChange(e.target.value)
          setIsOpen(true)
        }}
        onFocus={() => setIsOpen(true)}
        placeholder="Type to search characters..."
        disabled={disabled}
      />
      {isOpen && filteredChars.length > 0 && (
        <div className="dropdown-menu">
          {filteredChars.map((char) => (
            <div
              key={char.id}
              className="dropdown-item"
              onClick={() => handleSelect(char)}
            >
              <img src={char.icon} alt={char.name} className="char-icon" />
              <div className="char-info">
                <div className="char-name">{char.name}</div>
                <div className="char-details">
                  {char.rarity}★ • {getElementName(char.element)} • {getPathName(char.path)}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function Game() {
  const [mode, setMode] = useState(() => {
    return localStorage.getItem('gameMode') || 'daily'
  })
  
  const [target, setTarget] = useState(() => {
    if (mode === 'daily') {
      const today = getTodayDateString()
      const savedDate = localStorage.getItem('dailyDate')
      
      // If saved date matches today, load saved state
      if (savedDate === today) {
        const savedTarget = localStorage.getItem('dailyTarget')
        if (savedTarget) {
          return JSON.parse(savedTarget)
        }
      }
      
      // Otherwise, generate new daily character
      const dailyChar = getDailyCharacter(today)
      localStorage.setItem('dailyDate', today)
      localStorage.setItem('dailyTarget', JSON.stringify(dailyChar))
      return dailyChar
    } else {
      return pickRandomCharacter()
    }
  })
  
  const [guesses, setGuesses] = useState(() => {
    if (mode === 'daily') {
      const today = getTodayDateString()
      const savedDate = localStorage.getItem('dailyDate')
      if (savedDate === today) {
        const savedGuesses = localStorage.getItem('dailyGuesses')
        if (savedGuesses) {
          return JSON.parse(savedGuesses)
        }
      }
    }
    return []
  })
  
  const [input, setInput] = useState('')
  const [message, setMessage] = useState('')
  
  const [gameWon, setGameWon] = useState(() => {
    if (mode === 'daily') {
      const today = getTodayDateString()
      const savedDate = localStorage.getItem('dailyDate')
      if (savedDate === today) {
        const savedWon = localStorage.getItem('dailyGameWon')
        return savedWon === 'true'
      }
    }
    return false
  })
  
  const [gameLost, setGameLost] = useState(() => {
    if (mode === 'daily') {
      const today = getTodayDateString()
      const savedDate = localStorage.getItem('dailyDate')
      if (savedDate === today) {
        const savedLost = localStorage.getItem('dailyGameLost')
        return savedLost === 'true'
      }
    }
    return false
  })
  
  const [streak, setStreak] = useState(() => {
    const savedStreak = localStorage.getItem('endlessStreak')
    return savedStreak ? parseInt(savedStreak) : 0
  })
  
  const [bestStreak, setBestStreak] = useState(() => {
    const savedBest = localStorage.getItem('endlessBestStreak')
    return savedBest ? parseInt(savedBest) : 0
  })
  
  const [timeUntilNext, setTimeUntilNext] = useState('')
  
  const [player, setPlayer] = useState(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const playerRef = useRef(null)
  const progressIntervalRef = useRef(null)

  // Countdown timer for daily mode
  useEffect(() => {
    if (mode !== 'daily') return

    function updateCountdown() {
      const now = new Date()
      const tomorrow = new Date(now)
      tomorrow.setDate(tomorrow.getDate() + 1)
      tomorrow.setHours(0, 0, 0, 0)
      
      const diff = tomorrow - now
      const hours = Math.floor(diff / (1000 * 60 * 60))
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
      const seconds = Math.floor((diff % (1000 * 60)) / 1000)
      
      setTimeUntilNext(`${hours}h ${minutes}m ${seconds}s`)
    }

    updateCountdown()
    const interval = setInterval(updateCountdown, 1000)

    return () => clearInterval(interval)
  }, [mode])

  // Load YouTube IFrame API
  useEffect(() => {
    if (!window.YT) {
      const tag = document.createElement('script')
      tag.src = 'https://www.youtube.com/iframe_api'
      const firstScriptTag = document.getElementsByTagName('script')[0]
      firstScriptTag.parentNode.insertBefore(tag, firstScriptTag)
    }

    window.onYouTubeIframeAPIReady = () => {
      console.log('YouTube API Ready')
    }
  }, [])

  // Initialize player when target changes
  useEffect(() => {
    if (!target?.youtubeId) return

    const initPlayer = () => {
      if (!window.YT || !window.YT.Player) {
        setTimeout(initPlayer, 100)
        return
      }

      if (playerRef.current) {
        playerRef.current.destroy()
      }

      const newPlayer = new window.YT.Player('youtube-player', {
        height: '0',
        width: '0',
        videoId: target.youtubeId,
        playerVars: {
          autoplay: 0,
          controls: 0,
        },
        events: {
          onReady: () => {
            console.log('Player ready for:', target.name)
            setPlayer(newPlayer)
            playerRef.current = newPlayer
            
            // Get duration when ready
            const videoDuration = newPlayer.getDuration()
            setDuration(videoDuration)
          },
          onStateChange: (event) => {
            if (event.data === window.YT.PlayerState.PLAYING) {
              setIsPlaying(true)
              
              // Start updating progress
              if (progressIntervalRef.current) {
                clearInterval(progressIntervalRef.current)
              }
              progressIntervalRef.current = setInterval(() => {
                if (playerRef.current) {
                  const time = playerRef.current.getCurrentTime()
                  setCurrentTime(time)
                }
              }, 100)
            } else {
              setIsPlaying(false)
              
              // Stop updating progress
              if (progressIntervalRef.current) {
                clearInterval(progressIntervalRef.current)
                progressIntervalRef.current = null
              }
            }
          }
        }
      })
    }

    initPlayer()

    return () => {
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current)
      }
      if (playerRef.current) {
        try {
          playerRef.current.stopVideo()
        } catch (e) {
          console.error('Error stopping video:', e)
        }
      }
      setCurrentTime(0)
      setDuration(0)
    }
  }, [target])

  const remaining = MAX_GUESSES - guesses.length
  const guessedNames = guesses.map(g => g.name)

  function playClip() {
    if (!target?.youtubeId) {
      setMessage('No theme song available for this character.')
      return
    }
    
    if (!player) {
      setMessage('Player loading... Please try again in a moment.')
      return
    }

    try {
      if (isPlaying) {
        player.pauseVideo()
        setIsPlaying(false)
      } else {
        player.playVideo()
      }
    } catch (e) {
      console.error('Error playing video:', e)
      setMessage('Error playing theme. Please try refreshing.')
    }
  }

  function handleSeek(e) {
    if (!player) return
    
    const seekBar = e.target
    const clickPosition = e.nativeEvent.offsetX
    const seekBarWidth = seekBar.offsetWidth
    const seekTime = (clickPosition / seekBarWidth) * duration
    
    try {
      player.seekTo(seekTime, true)
      setCurrentTime(seekTime)
    } catch (e) {
      console.error('Error seeking:', e)
    }
  }

  function formatTime(seconds) {
    if (!seconds || isNaN(seconds)) return '0:00'
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  function compareVersions(guessVersion, targetVersion) {
    // Convert version strings like "1.0" to numbers for comparison
    const guessNum = parseFloat(guessVersion)
    const targetNum = parseFloat(targetVersion)
    
    if (guessNum === targetNum) return 'match'
    if (guessNum < targetNum) return 'older'
    return 'newer'
  }

  function submitGuess(character) {
    if (!character) return
    
    const alreadyGuessed = guesses.find(g => g.id === character.id)
    if (alreadyGuessed) {
      setMessage('You already guessed that character.')
      return
    }

    const newGuesses = [...guesses, character]
    setGuesses(newGuesses)
    setInput('')

    if (character.id === target.id) {
      setMessage(`Correct! It was ${target.name}!`)
      setGameWon(true)
      
      // Update streak for endless mode
      if (mode === 'endless') {
        const newStreak = streak + 1
        setStreak(newStreak)
        localStorage.setItem('endlessStreak', newStreak.toString())
        
        if (newStreak > bestStreak) {
          setBestStreak(newStreak)
          localStorage.setItem('endlessBestStreak', newStreak.toString())
        }
      }
    } else {
      if (newGuesses.length >= MAX_GUESSES) {
        setMessage(`Out of guesses — the answer was ${target.name}.`)
        setGameLost(true)
        
        // Reset streak for endless mode
        if (mode === 'endless') {
          setStreak(0)
          localStorage.setItem('endlessStreak', '0')
        }
      } else {
        setMessage(`Incorrect — try again! (${MAX_GUESSES - newGuesses.length} guesses left)`)
      }
    }
  }

  // Save daily game state to localStorage
  useEffect(() => {
    if (mode === 'daily') {
      const today = getTodayDateString()
      localStorage.setItem('dailyDate', today)
      localStorage.setItem('dailyGuesses', JSON.stringify(guesses))
      localStorage.setItem('dailyGameWon', gameWon.toString())
      localStorage.setItem('dailyGameLost', gameLost.toString())
    }
  }, [mode, guesses, gameWon, gameLost])

  function switchMode(newMode) {
    setMode(newMode)
    localStorage.setItem('gameMode', newMode)
    
    if (newMode === 'daily') {
      const today = getTodayDateString()
      const savedDate = localStorage.getItem('dailyDate')
      
      if (savedDate === today) {
        // Load saved daily game
        const savedTarget = localStorage.getItem('dailyTarget')
        const savedGuesses = localStorage.getItem('dailyGuesses')
        const savedWon = localStorage.getItem('dailyGameWon')
        const savedLost = localStorage.getItem('dailyGameLost')
        
        if (savedTarget) setTarget(JSON.parse(savedTarget))
        if (savedGuesses) setGuesses(JSON.parse(savedGuesses))
        setGameWon(savedWon === 'true')
        setGameLost(savedLost === 'true')
      } else {
        // Start new daily game
        const dailyChar = getDailyCharacter(today)
        localStorage.setItem('dailyDate', today)
        localStorage.setItem('dailyTarget', JSON.stringify(dailyChar))
        setTarget(dailyChar)
        setGuesses([])
        setGameWon(false)
        setGameLost(false)
      }
    } else {
      // Endless mode - start new game
      setTarget(pickRandomCharacter())
      setGuesses([])
      setGameWon(false)
      setGameLost(false)
    }
    
    setInput('')
    setMessage('')
  }

  function resetGame() {
    if (mode === 'daily') {
      // In daily mode, can't reset - must wait for next day
      setMessage("Daily challenge can't be reset. Try Endless mode!")
      return
    }
    
    // Endless mode - pick new random character
    setTarget(pickRandomCharacter())
    setGuesses([])
    setInput('')
    setMessage('')
    setGameWon(false)
    setGameLost(false)
  }

  return (
    <div className="game">
      <a 
        href="https://github.com/sentrisentri/HSRsongdle" 
        target="_blank" 
        rel="noopener noreferrer" 
        className="github-link"
        aria-label="View source on GitHub"
      >
        <svg height="32" viewBox="0 0 16 16" width="32" fill="currentColor">
          <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"></path>
        </svg>
      </a>
      <h1>HSR Songdle</h1>
      
      {/* Mode Selector */}
      <div className="mode-selector">
        <button 
          className={`mode-button ${mode === 'daily' ? 'active' : ''}`}
          onClick={() => switchMode('daily')}
        >
          Daily
        </button>
        <button 
          className={`mode-button ${mode === 'endless' ? 'active' : ''}`}
          onClick={() => switchMode('endless')}
        >
          Endless
        </button>
      </div>
      
      <p className="subtitle">
        {mode === 'daily' ? 'Daily challenge - Same for everyone!' : 'Endless mode - Practice as much as you want!'}
        <br />
        Guess the Honkai: Star Rail character from just their theme. You have {MAX_GUESSES} guesses.
      </p>

      {/* Hidden YouTube player */}
      <div id="youtube-player" style={{ display: 'none' }}></div>

      <div className="controls">
        <button onClick={playClip}>
          {isPlaying ? 'Pause' : 'Play Theme'}
        </button>
        {mode === 'endless' && (
          <button onClick={resetGame}>
            New Character
          </button>
        )}
      </div>

      {/* Seek bar */}
      {target?.youtubeId && duration > 0 && (
        <div className="player-controls">
          <div className="time-display">{formatTime(currentTime)}</div>
          <div className="seek-bar-container" onClick={handleSeek}>
            <div className="seek-bar">
              <div 
                className="seek-bar-progress" 
                style={{ width: `${(currentTime / duration) * 100}%` }}
              />
            </div>
          </div>
          <div className="time-display">{formatTime(duration)}</div>
        </div>
      )}

      {!gameWon && !gameLost && (
        <div className="guess-area">
          <CharacterDropdown
            value={input}
            onChange={setInput}
            onSelect={submitGuess}
            disabled={gameWon || gameLost}
            excludeNames={guessedNames}
          />
        </div>
      )}

      <div className="status">
        <p>Guesses: {guesses.length}/{MAX_GUESSES}</p>
        {mode === 'endless' && (
          <p className="streak-display">
            Current Streak: {streak} | Best: {bestStreak}
          </p>
        )}
        {mode === 'daily' && timeUntilNext && (
          <p className="countdown-display">
            Next daily in: {timeUntilNext}
          </p>
        )}
        {message && <p className="message">{message}</p>}
      </div>

      {(gameWon || gameLost) && target && (
        <div className="answer-reveal">
          <h3>The answer was:</h3>
          <div className="answer-card">
            <img src={target.icon} alt={target.name} className="answer-icon" />
            <div className="answer-info">
              <div className="answer-name">{target.name}</div>
              <div className="answer-details">
                {target.rarity}★ • {getElementName(target.element)} • {getPathName(target.path)}
                {target.faction && <div>Faction: {target.faction}</div>}
              </div>
            </div>
          </div>
        </div>
      )}

      {guesses.length > 0 && (
        <div className="guesses">
          <h3>Your Guesses:</h3>
          {[...guesses].reverse().map((char, i) => (
            <div key={i} className="guess-card">
              <img src={char.icon} alt={char.name} className="guess-icon" />
              <div className="guess-name">{char.name}</div>
              <div className="guess-attributes">
                <div className={`attribute ${char.rarity === target.rarity ? 'match' : 'no-match'}`}>
                  <div className="attr-label">Rarity</div>
                  <div className="attr-value">{char.rarity}★</div>
                </div>
                <div className={`attribute ${char.element === target.element ? 'match' : 'no-match'}`}>
                  <div className="attr-label">Element</div>
                  <div className="attr-value">{getElementName(char.element)}</div>
                </div>
                <div className={`attribute ${char.path === target.path ? 'match' : 'no-match'}`}>
                  <div className="attr-label">Path</div>
                  <div className="attr-value">{getPathName(char.path)}</div>
                </div>
                <div className={`attribute ${char.faction === target.faction ? 'match' : 'no-match'}`}>
                  <div className="attr-label">Faction</div>
                  <div className="attr-value">{char.faction || 'Unknown'}</div>
                </div>
                <div className={`attribute ${compareVersions(char.debutVersion, target.debutVersion)}`}>
                  <div className="attr-label">Debut</div>
                  <div className="attr-value">
                    {char.debutVersion}
                    {compareVersions(char.debutVersion, target.debutVersion) === 'older' && ' ↑'}
                    {compareVersions(char.debutVersion, target.debutVersion) === 'newer' && ' ↓'}
                  </div>
                </div>
              </div>
              {char.id === target.id && <span className="check-mark">✓</span>}
            </div>
          ))}
        </div>
      )}
      
      <footer className="disclaimer">
        <p>HSR Songdle is not affiliated with Honkai: Star Rail or HoYoverse. Certain songs are tnbee covers.</p>
      </footer>
    </div>
  )
}

export default function App() {
  return <Game />
}
