/**
 * Achievement System
 * Handle achievement unlock, notifications, dan progress tracking
 */

class AchievementManager {
  constructor() {
    this.achievements = storage.getAchievements();
    this.onAchievementUnlock = null;
    this.init();
  }

  /**
   * Initialize achievement system
   */
  init() {
    console.log('🏆 Achievement System initialized');
  }

  /**
   * Check and unlock achievement
   */
  check(achievementId) {
    if (storage.isAchievementUnlocked(achievementId)) {
      return false;
    }

    const achieved = storage.unlockAchievement(achievementId);
    if (achieved) {
      this.onUnlock(achievementId);
    }
    return achieved;
  }

  /**
   * Handle achievement unlock
   */
  onUnlock(achievementId) {
    const achievement = CONFIG.ACHIEVEMENTS[achievementId];
    if (achievement) {
      console.log(`🎉 Achievement Unlocked: ${achievement.title}`);
      soundManager.play('levelComplete');
      
      // Add bonus XP
      const { profile } = storage.addXP(achievement.points || 10);
      
      // Trigger callback if exists
      if (this.onAchievementUnlock) {
        this.onAchievementUnlock(achievement, profile);
      }
    }
  }

  /**
   * Check first win
   */
  checkFirstWin() {
    this.check('FIRST_WIN');
  }

  /**
   * Check perfect score
   */
  checkPerfectScore(score) {
    if (score >= 100) {
      this.check('PERFECT_SCORE');
    }
  }

  /**
   * Check flawless victory
   */
  checkFlawless(lives) {
    if (lives === 100) { // Full health
      this.check('FLAWLESS');
    }
  }

  /**
   * Check win streak
   */
  checkStreak(streak) {
    if (streak === 5) {
      this.check('STREAK_5');
    }
    if (streak === 10) {
      this.check('STREAK_10');
    }
  }

  /**
   * Check level achievements
   */
  checkLevel(level) {
    if (level === 10) {
      this.check('CHEMIST');
    }
    if (level === 20) {
      this.check('MASTER');
    }
  }

  /**
   * Check daily challenge completion
   */
  checkDailyChallenge() {
    const stats = storage.getGameStats();
    // Bisa dihitung dari daily challenges yang selesai
    this.check('DAILY_HUNTER');
  }

  /**
   * Check all games played
   */
  checkAllGames() {
    const stats = storage.getGameStats();
    const gamesPlayed = Object.values(stats.gamesPlayedByMode);
    if (gamesPlayed.every(count => count > 0)) {
      this.check('ALL_GAMES');
    }
  }

  /**
   * Get all achievements
   */
  getAllAchievements() {
    return CONFIG.ACHIEVEMENTS;
  }

  /**
   * Get user achievements
   */
  getUserAchievements() {
    return storage.getAchievements();
  }

  /**
   * Get achievement progress
   */
  getProgress() {
    const userAchievements = storage.getAchievements();
    const totalAchievements = Object.keys(CONFIG.ACHIEVEMENTS).length;
    const unlockedCount = Object.keys(userAchievements).length;
    const percentage = (unlockedCount / totalAchievements * 100).toFixed(1);

    return {
      unlocked: unlockedCount,
      total: totalAchievements,
      percentage: parseFloat(percentage),
      points: storage.getTotalAchievementPoints()
    };
  }

  /**
   * Get locked achievements
   */
  getLockedAchievements() {
    const userAchievements = storage.getAchievements();
    return Object.keys(CONFIG.ACHIEVEMENTS)
      .filter(key => !userAchievements[key])
      .map(key => ({ id: key, ...CONFIG.ACHIEVEMENTS[key] }));
  }

  /**
   * Get unlocked achievements
   */
  getUnlockedAchievements() {
    const userAchievements = storage.getAchievements();
    return Object.keys(userAchievements)
      .map(key => ({ id: key, ...userAchievements[key] }));
  }
}

// Create global instance
const achievementManager = new AchievementManager();

// Export for modular usage
if (typeof module !== 'undefined' && module.exports) {
  module.exports = AchievementManager;
}