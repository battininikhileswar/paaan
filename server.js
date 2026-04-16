const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '/')));

// Mock Data
const dashboardData = {
    stats: {
        totalTeams: 248,
        totalMatches: 1847,
        prizePool: 125000,
        activePlayers: 3847
    },
    tournaments: [
        { id: 1, name: 'Cyberpunk Invitational', game: 'VALORANT', status: 'live', prize: 50000, teams: 16, date: 'Oct 24, 2024', image: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60' },
        { id: 2, name: 'Elite League Season 5', game: 'CS:GO 2', status: 'upcoming', prize: 25000, teams: 32, date: 'Nov 12, 2024', image: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60' },
        { id: 3, name: 'Pro Series: Apex Legends', game: 'Apex Legends', status: 'upcoming', prize: 15000, teams: 20, date: 'Nov 05, 2024', image: 'https://images.unsplash.com/photo-1550745671-33123847053e?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60' },
        { id: 4, name: 'Global Championship', game: 'Dota 2', status: 'completed', prize: 100000, teams: 16, date: 'Sept 15, 2024', image: 'https://images.unsplash.com/photo-1542751110-97427bbecf20?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60' },
        { id: 5, name: 'Street Fighter Masters', game: 'SF6', status: 'live', prize: 10000, teams: 8, date: 'Oct 16, 2024', image: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60' },
        { id: 6, name: 'Overwatch Contenders', game: 'Overwatch 2', status: 'completed', prize: 30000, teams: 12, date: 'Aug 20, 2024', image: 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60' }
    ],
    leaderboard: [
        { rank: 1, name: 'Team Alpha', logo: 'ff006e', matches: 45, wins: 38, points: 1140, winRate: 84 },
        { rank: 2, name: 'Omega Squad', logo: '3a86ff', matches: 42, wins: 32, points: 960, winRate: 76 },
        { rank: 3, name: 'Neon Ghosts', logo: '8338ec', matches: 40, wins: 28, points: 840, winRate: 70 },
        { rank: 4, name: 'Cyber Dragons', logo: 'fb5607', matches: 38, wins: 24, points: 720, winRate: 63 },
        { rank: 5, name: 'Pixel Warriors', logo: 'ffbe0b', matches: 36, wins: 20, points: 600, winRate: 55 }
    ],
    teams: [
        { id: 1, name: 'Team Alpha', logo: 'ff006e', members: 5, rank: 'Diamond', status: 'Active' },
        { id: 2, name: 'Omega Squad', logo: '3a86ff', members: 6, rank: 'Platinum', status: 'In Tournament' },
        { id: 3, name: 'Neon Ghosts', logo: '8338ec', members: 5, rank: 'Diamond', status: 'Active' },
        { id: 4, name: 'Cyber Dragons', logo: 'fb5607', members: 5, rank: 'Gold', status: 'Inactive' },
        { id: 5, name: 'Pixel Warriors', logo: 'ffbe0b', members: 4, rank: 'Silver', status: 'Active' },
        { id: 6, name: 'Void Walkers', logo: '00f5d4', members: 5, rank: 'Platinum', status: 'In Tournament' }
    ],
    schedule: [
        { time: '18:00', team1: 'Team Alpha', team2: 'Omega Squad', game: 'VALORANT', date: 'Today' },
        { time: '20:30', team1: 'Neon Ghosts', team2: 'Cyber Dragons', game: 'CS:GO 2', date: 'Today' },
        { time: '15:00', team1: 'Pixel Warriors', team2: 'Void Walkers', game: 'Apex Legends', date: 'Tomorrow' }
    ]
};

// API Endpoints
app.get('/api/stats', (req, res) => {
    res.json(dashboardData.stats);
});

app.get('/api/tournaments', (req, res) => {
    const { status } = req.query;
    if (status && status !== 'all') {
        return res.json(dashboardData.tournaments.filter(t => t.status === status));
    }
    res.json(dashboardData.tournaments);
});

app.get('/api/leaderboard', (req, res) => {
    res.json(dashboardData.leaderboard);
});

app.get('/api/teams', (req, res) => {
    res.json(dashboardData.teams);
});

app.get('/api/schedule', (req, res) => {
    res.json(dashboardData.schedule);
});

// Root route
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
