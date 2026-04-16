document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const loadingScreen = document.getElementById('loadingScreen');
    const themeToggle = document.getElementById('themeToggle');
    const darkModeToggle = document.getElementById('darkModeToggle');
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const sidebar = document.getElementById('sidebar');
    const mobileOverlay = document.getElementById('mobileOverlay');
    const navItems = document.querySelectorAll('.nav-item');
    const sections = document.querySelectorAll('.content-section');
    const statValues = document.querySelectorAll('.stat-value');
    const tournamentsGrid = document.getElementById('tournamentsGrid');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const leaderboardBody = document.getElementById('leaderboardBody');

    // API Base URL
    const API_URL = '/api';

    // 1. Initial Loading
    window.addEventListener('load', async () => {
        try {
            // Load all data from backend
            await Promise.all([
                loadStats(),
                renderTournaments('all'),
                renderLeaderboard(),
                renderTeams(),
                renderSchedule()
            ]);

            setTimeout(() => {
                loadingScreen.style.opacity = '0';
                loadingScreen.style.visibility = 'hidden';
            }, 1000);
        } catch (error) {
            console.error('Error loading dashboard data:', error);
            // Even if it fails, hide loading screen
            loadingScreen.style.display = 'none';
        }
    });

    // 2. Navigation
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const targetSection = item.getAttribute('data-section');
            
            // Update active nav
            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');

            // Show corresponding section
            sections.forEach(section => {
                section.classList.remove('active');
                if (section.id === targetSection) {
                    section.classList.add('active');
                }
            });

            // Close mobile menu if open
            sidebar.classList.remove('active');
            mobileOverlay.classList.remove('active');
        });
    });

    // 3. Theme Toggle
    function toggleTheme() {
        const currentTheme = document.body.getAttribute('data-theme');
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        document.body.setAttribute('data-theme', newTheme);
        
        const icon = themeToggle.querySelector('i');
        icon.className = newTheme === 'light' ? 'fas fa-sun' : 'fas fa-moon';
        
        // Update the checkbox in settings
        if (darkModeToggle) {
            darkModeToggle.checked = newTheme === 'dark';
        }
    }

    themeToggle.addEventListener('click', toggleTheme);
    if (darkModeToggle) {
        darkModeToggle.addEventListener('change', toggleTheme);
    }

    // 4. Mobile Menu
    mobileMenuBtn.addEventListener('click', () => {
        sidebar.classList.add('active');
        mobileOverlay.classList.add('active');
    });

    mobileOverlay.addEventListener('click', () => {
        sidebar.classList.remove('active');
        mobileOverlay.classList.remove('active');
    });

    // 5. Load Stats and Animate Counters
    async function loadStats() {
        const response = await fetch(`${API_URL}/stats`);
        const stats = await response.json();
        
        const statsMap = {
            'Total Teams': stats.totalTeams,
            'Total Matches': stats.totalMatches,
            'Prize Pool ($)': stats.prizePool,
            'Active Players': stats.activePlayers
        };

        statValues.forEach(counter => {
            const label = counter.nextElementSibling.innerText;
            if (statsMap[label] !== undefined) {
                counter.setAttribute('data-target', statsMap[label]);
                animateCounter(counter);
            }
        });
    }

    function animateCounter(counter) {
        const target = +counter.getAttribute('data-target');
        const duration = 2000;
        const increment = target / (duration / 16);

        let currentCount = 0;
        const updateCount = () => {
            currentCount += increment;
            if (currentCount < target) {
                counter.innerText = Math.ceil(currentCount).toLocaleString();
                requestAnimationFrame(updateCount);
            } else {
                counter.innerText = target.toLocaleString();
            }
        };
        updateCount();
    }

    // 6. Render Tournaments
    async function renderTournaments(filter) {
        tournamentsGrid.innerHTML = '<div class="loader-small"></div>';
        
        const response = await fetch(`${API_URL}/tournaments?status=${filter}`);
        const tournaments = await response.json();
        
        tournamentsGrid.innerHTML = '';
        tournaments.forEach(t => {
            const card = document.createElement('div');
            card.className = 'tournament-card glass-card';
            card.innerHTML = `
                <div class="tournament-banner">
                    <img src="${t.image}" alt="${t.name}">
                    <span class="tournament-status status-${t.status}">${t.status}</span>
                </div>
                <div class="tournament-details">
                    <h3 class="tournament-name">${t.name}</h3>
                    <div class="tournament-info">
                        <span><i class="fas fa-gamepad"></i> ${t.game}</span>
                        <span><i class="fas fa-users"></i> ${t.teams} Teams</span>
                    </div>
                    <div class="tournament-footer">
                        <span class="prize-amount">$${t.prize.toLocaleString()}</span>
                        <button class="join-btn">${t.status === 'completed' ? 'Results' : 'Join Now'}</button>
                    </div>
                </div>
            `;
            tournamentsGrid.appendChild(card);
        });
    }

    // 7. Tournament Filtering
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            renderTournaments(btn.getAttribute('data-filter'));
        });
    });

    // 8. Render Leaderboard
    async function renderLeaderboard() {
        const response = await fetch(`${API_URL}/leaderboard`);
        const leaderboard = await response.json();
        
        leaderboardBody.innerHTML = '';
        leaderboard.forEach(item => {
            const tr = document.createElement('tr');
            const rankClass = item.rank <= 3 ? `top-rank-${item.rank}` : '';
            tr.innerHTML = `
                <td class="rank-cell ${rankClass}">#${item.rank}</td>
                <td>
                    <div class="team-cell">
                        <img src="https://ui-avatars.com/api/?name=${item.name.replace(' ', '+')}&background=${item.logo}&color=fff" class="team-avatar" alt="${item.name}">
                        <span class="team-name">${item.name}</span>
                    </div>
                </td>
                <td>${item.matches}</td>
                <td>${item.wins}</td>
                <td>${item.points}</td>
                <td>
                    <div class="win-rate-bar">
                        <div class="win-rate-fill" style="width: ${item.winRate}%"></div>
                    </div>
                    <span>${item.winRate}%</span>
                </td>
            `;
            leaderboardBody.appendChild(tr);
        });
    }

    // 9. Render Teams
    async function renderTeams() {
        const teamsGrid = document.getElementById('teamsGrid');
        if (!teamsGrid) return;
        
        const response = await fetch(`${API_URL}/teams`);
        const teams = await response.json();
        
        teamsGrid.innerHTML = '';
        teams.forEach(team => {
            const card = document.createElement('div');
            card.className = 'glass-card team-card-item';
            card.style.padding = '20px';
            card.style.display = 'flex';
            card.style.flexDirection = 'column';
            card.style.alignItems = 'center';
            card.style.textAlign = 'center';
            card.style.gap = '15px';
            
            card.innerHTML = `
                <img src="https://ui-avatars.com/api/?name=${team.name.replace(' ', '+')}&background=${team.logo}&color=fff&size=80" style="border-radius: 15px; border: 2px solid var(--glass-border);">
                <h3 style="margin: 0;">${team.name}</h3>
                <div style="display: flex; gap: 10px; font-size: 0.85rem; color: var(--text-muted);">
                    <span><i class="fas fa-users"></i> ${team.members} Members</span>
                    <span><i class="fas fa-award"></i> ${team.rank}</span>
                </div>
                <span style="padding: 5px 12px; border-radius: 15px; background: rgba(255,255,255,0.05); font-size: 0.75rem;">${team.status}</span>
                <button class="join-btn" style="width: 100%;">View Profile</button>
            `;
            teamsGrid.appendChild(card);
        });
    }

    // 10. Render Schedule
    async function renderSchedule() {
        const scheduleTimeline = document.getElementById('scheduleTimeline');
        if (!scheduleTimeline) return;

        const response = await fetch(`${API_URL}/schedule`);
        const matches = await response.json();

        scheduleTimeline.innerHTML = '<div style="display: grid; gap: 20px;"></div>';
        const container = scheduleTimeline.querySelector('div');

        matches.forEach(match => {
            const item = document.createElement('div');
            item.className = 'glass-card';
            item.style.display = 'flex';
            item.style.justifyContent = 'space-between';
            item.style.alignItems = 'center';
            item.style.padding = '20px';

            item.innerHTML = `
                <div style="display: flex; flex-direction: column; gap: 5px;">
                    <span style="color: var(--primary); font-weight: 800;">${match.time}</span>
                    <span style="font-size: 0.8rem; color: var(--text-muted);">${match.date}</span>
                </div>
                <div style="display: flex; align-items: center; gap: 20px; flex: 1; justify-content: center;">
                    <span style="font-weight: 600;">${match.team1}</span>
                    <span style="color: var(--text-muted); font-style: italic;">VS</span>
                    <span style="font-weight: 600;">${match.team2}</span>
                </div>
                <div style="text-align: right;">
                    <span style="display: block; font-weight: 600;">${match.game}</span>
                    <button class="join-btn" style="margin-top: 5px; font-size: 0.75rem;">Set Reminder</button>
                </div>
            `;
            container.appendChild(item);
        });
    }

    // Search Functionality
    const searchInput = document.querySelector('.search-input');
    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase();
        console.log('Searching for:', query);
    });

    // Notification click
    const notificationBtn = document.getElementById('notificationBtn');
    notificationBtn.addEventListener('click', () => {
        alert('You have 3 new notifications from Cyberpunk Invitational!');
    });
});
