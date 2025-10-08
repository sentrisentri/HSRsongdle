# HSR Songdle

A Wordle-style guessing game for Honkai: Star Rail characters based on their theme songs.

## About

HSR Songdle challenges players to identify Honkai: Star Rail characters by listening to their official theme music. Players have 6 attempts to guess the correct character, with each guess providing color-coded feedback across multiple attributes including rarity, element, path, faction, and debut version.

## Features

- **Audio-Based Gameplay**: Listen to character theme songs directly from YouTube
- **Interactive Seek Bar**: Control playback with a custom progress bar
- **Smart Guessing System**: Searchable dropdown with intelligent filtering
- **Color-Coded Feedback**: Visual hints showing how close your guess is
  - Green: Exact match
  - Red: No match
  - Arrows: Indicates if the target character debuted earlier or later
- **48 Playable Characters**: Curated selection of characters with official theme songs
- **Glassmorphism UI**: Modern, semi-transparent interface with dark red theming

## Technology Stack

- **Frontend**: React 18.3.1
- **Build Tool**: Vite 5.4.2
- **Styling**: Custom CSS with glassmorphism effects
- **Media**: YouTube IFrame API for audio playback
- **Data Source**: Character data fetched via yatta-py API

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone https://github.com/sentrisentri/HSRsongdle.git
cd HSRsongdle
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:5173`

### Building for Production

```bash
npm run build
```

The production-ready files will be generated in the `dist` directory.

## Game Rules

1. Listen to the character's theme song
2. Type and select a character from the dropdown
3. Submit your guess
4. Review the color-coded feedback:
   - **Rarity**: Star rating (4 or 5 stars)
   - **Element**: Physical, Fire, Ice, Lightning, Wind, Quantum, or Imaginary
   - **Path**: Destruction, Preservation, The Hunt, Erudition, Harmony, Nihility, Abundance, or Remembrance
   - **Faction**: Character's organization or origin
   - **Debut Version**: Game version when the character was released
5. You have 6 total guesses to identify the character
6. Start a new game anytime with the "New Character" button

## Character Data

The game includes 82 Honkai: Star Rail characters with complete metadata. 48 characters have mapped YouTube theme songs from official sources including:
- Experience the Paths Vol. 1-4 (Official Soundtrack)
- Individual character trailers and promotional videos

Character data includes:
- Name and icon
- Rarity (4-star or 5-star)
- Element type
- Path classification
- Faction affiliation
- Debut version (e.g., 1.0, 2.5, 3.0)
- YouTube video ID (for characters with theme songs)

## Data Sources

- **Character Information**: [yatta.top](https://yatta.top) via yatta-py API
- **Theme Song Mappings**: [Honkai: Star Rail Wiki](https://honkai-star-rail.fandom.com/wiki/Experience_the_Paths_Vol._1)
- **Audio Playback**: YouTube (unlisted playlist of character themes)

## Project Structure

```
HSRsongdle/
├── public/
│   ├── Background.png          # Game background image
│   └── fonts/                  # DINPro-Bold font files
├── src/
│   ├── App.jsx                 # Main game component
│   ├── App.css                 # Styling and animations
│   ├── characters.json         # Character database
│   └── main.jsx                # React entry point
├── fetch_characters.py         # Script to fetch character data
├── add_debut_versions.py       # Script to add version metadata
└── package.json                # Project dependencies
```

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build locally

## Contributing

Contributions are welcome! Feel free to:
- Report bugs or issues
- Suggest new features
- Submit pull requests
- Update character data or theme song mappings

## License

This project is open source and available under the MIT License.

## Acknowledgments

- HoYoverse for creating Honkai: Star Rail
- yatta.top for providing character API data
- Honkai: Star Rail Wiki community for theme song documentation
- All contributors and players

## Contact

Project maintained by [sentrisentri](https://github.com/sentrisentri)

Repository: [https://github.com/sentrisentri/HSRsongdle](https://github.com/sentrisentri/HSRsongdle)
