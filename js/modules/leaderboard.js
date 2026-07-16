/**
 * Leaderboard Manager
 * Handle leaderboard display, ranking, dan updates
 */

class LeaderboardManager {
  constructor() {
    this.currentPeriod = 'allTime';
    this.currentGameFilter = null;
    this.init();
  }

  /**
   * Initialize leaderboard
   */
  init() {
    console.log('🏅 Leaderboard Manager initialized');
  }

  /**
   * Get leaderboard entries
   */
  getLeaderboard(period = 'allTime', gameId = null) {
    let entries = storage.getLeaderboard(period);
    
    if (gameId) {
      entries = entries.filter(e => e.gameId === gameId);
    }
    
    return entries;
  }

  /**
   * Get top 10 scores
   */
  getTop10(period = 'allTime') {
    return this.getLeaderboard(period).slice(0, 10);
  }

  /**
   * Get user rank
   */
  getUserRank(period = 'allTime') {
    const userProfile = storage.getUserProfile();
    const leaderboard = this.getLeaderboard(period);
    const rank = leaderboard.findIndex(e => e.playerName === userProfile.nickname) + 1;
    return rank > 0 ? rank : null;
  }

  /**
   * Get user position info
   */
  getUserPosition(period = 'allTime') {
    const userProfile = storage.getUserProfile();
    const leaderboard = this.getLeaderboard(period);
    const userScore = leaderboard.find(e => e.playerName === userProfile.nickname);
    const rank = leaderboard.findIndex(e => e.playerName === userProfile.nickname) + 1;
    
    if (rank > 0) {
      return {
        rank,
        score: userScore.score,
        position: `#${rank} / ${leaderboard.length}`,
        percentile: ((leaderboard.length - rank + 1) / leaderboard.length * 100).toFixed(1)
      };
    }
    return null;
  }

  /**
   * Get leaderboard by game
   */
  getGameLeaderboard(gameId, period = 'allTime') {
    return this.getLeaderboard(period, gameId);
  }

  /**
   * Get all game leaderboards
   */
  getAllGameLeaderboards(period = 'allTime') {
    const leaderboards = {};
    Object.keys(CONFIG.GAMES).forEach(gameId => {
      leaderboards[gameId] = this.getGameLeaderboard(parseInt(gameId), period);
    });
    return leaderboards;
  }

  /**
   * Get leaderboard stats
   */
  getStats(period = 'allTime') {
    const leaderboard = this.getLeaderboard(period);
    
    if (leaderboard.length === 0) {
      return {
        totalPlayers: 0,
        topScore: 0,
        averageScore: 0,
        medianScore: 0
      };
    }
    
    const scores = leaderboard.map(e => e.score);
    const topScore = Math.max(...scores);
    const averageScore = (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(0);
    const sortedScores = [...scores].sort((a, b) => a - b);
    const medianScore = sortedScores[Math.floor(sortedScores.length / 2)];
    
    return {
      totalPlayers: leaderboard.length,
      topScore,
      averageScore: parseFloat(averageScore),
      medianScore
    };
  }

  /**
   * Get competitive info
   */
  getCompetitiveInfo() {
    const userRank = this.getUserRank('allTime');
    const top10 = this.getTop10('allTime');
    const stats = this.getStats('allTime');
    
    return {
      userRank,
      topPlayers: top10.slice(0, 3),
      totalPlayers: stats.totalPlayers,
      topScore: stats.topScore
    };
  }

  /**
   * Format leaderboard entry for display
   */
  formatEntry(entry, rank) {
    return {
      rank: rank + 1,
      playerName: entry.playerName,
      score: entry.score,
      game: CONFIG.GAMES[entry.gameId]?.name || 'Unknown',
      difficulty: entry.difficulty,
      date: new Date(entry.timestamp).toLocaleDateString('id-ID'),
      time: new Date(entry.timestamp).toLocaleTimeString('id-ID')
    };
  }

  /**
   * Get formatted leaderboard
   */
  getFormattedLeaderboard(period = 'allTime', gameId = null, limit = 10) {
    const entries = this.getLeaderboard(period, gameId).slice(0, limit);
    return entries.map((entry, index) => this.formatEntry(entry, index));
  }

  /**
   * Check if new high score
   */
  isNewHighScore(score, gameId) {
    const topScore = storage.getGameStats().bestScores[gameId] || 0;
    return score > topScore;
  }

  /**
   * Get high score by game
   */
  getHighScoreByGame(gameId) {
    return storage.getGameStats().bestScores[gameId] || 0;
  }

  /**
   * Get all high scores
   */
  getAllHighScores() {
    return storage.getGameStats().bestScores;
  }

  /**
   * Export leaderboard data
   */
  exportData(period = 'allTime') {
    const leaderboard = this.getLeaderboard(period);
    return JSON.stringify(leaderboard, null, 2);
  }

  /**
   * Clear leaderboard (admin only)
   */
  clearLeaderboard(period = 'allTime') {
    if (confirm(`Are you sure you want to clear the ${period} leaderboard? This cannot be undone!`)) {
      const leaderboard = storage.get('leaderboard') || {};
      leaderboard[period] = [];
      storage.set('leaderboard', leaderboard);
      console.log(`Leaderboard ${period} cleared`);
      return true;
    }
    return false;
  }
}

// Create global instance
const leaderboardManager = new LeaderboardManager();

// Export for modular usage
if (typeof module !== 'undefined' && module.exports) {
  module.exports = LeaderboardManager;
}