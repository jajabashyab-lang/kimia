/**
 * Notification System
 * Handle toast notifications, alerts, dan feedback messages
 */

class NotificationManager {
  constructor() {
    this.notifications = [];
    this.container = null;
    this.init();
  }

  /**
   * Initialize notification system
   */
  init() {
    // Create notification container
    const container = document.createElement('div');
    container.id = 'notification-container';
    container.className = 'notification-container';
    document.body.appendChild(container);
    this.container = container;
    
    console.log('🔔 Notification System initialized');
  }

  /**
   * Show notification
   */
  show(message, type = 'info', duration = 3000) {
    const notification = {
      id: Date.now(),
      message,
      type,
      duration,
      createdAt: new Date()
    };

    this.notifications.push(notification);
    this.render(notification);

    if (duration > 0) {
      setTimeout(() => {
        this.remove(notification.id);
      }, duration);
    }

    return notification.id;
  }

  /**
   * Render notification
   */
  render(notification) {
    const el = document.createElement('div');
    el.id = `notification-${notification.id}`;
    el.className = `notification notification-${notification.type}`;
    el.innerHTML = `
      <div class="notification-content">
        <span class="notification-message">${notification.message}</span>
        <button class="notification-close" data-id="${notification.id}">×</button>
      </div>
    `;

    // Add close handler
    el.querySelector('.notification-close').addEventListener('click', () => {
      this.remove(notification.id);
    });

    this.container.appendChild(el);

    // Trigger animation
    setTimeout(() => {
      el.classList.add('notification-show');
    }, 10);
  }

  /**
   * Remove notification
   */
  remove(id) {
    const el = document.getElementById(`notification-${id}`);
    if (el) {
      el.classList.remove('notification-show');
      setTimeout(() => {
        el.remove();
      }, 300);
    }
    this.notifications = this.notifications.filter(n => n.id !== id);
  }

  /**
   * Clear all notifications
   */
  clearAll() {
    this.notifications.forEach(n => this.remove(n.id));
  }

  /**
   * Show success message
   */
  success(message, duration = 3000) {
    return this.show(message, 'success', duration);
  }

  /**
   * Show error message
   */
  error(message, duration = 5000) {
    return this.show(message, 'error', duration);
  }

  /**
   * Show warning message
   */
  warning(message, duration = 4000) {
    return this.show(message, 'warning', duration);
  }

  /**
   * Show info message
   */
  info(message, duration = 3000) {
    return this.show(message, 'info', duration);
  }

  /**
   * Show achievement notification
   */
  achievement(title, description, icon = '🏆') {
    const message = `${icon} <strong>${title}</strong><br/>${description}`;
    this.show(message, 'achievement', 5000);
  }

  /**
   * Show level up notification
   */
  levelUp(level) {
    this.show(`🎊 Level Up! You reached level ${level}!`, 'success', 4000);
  }

  /**
   * Show new high score notification
   */
  newHighScore(score) {
    this.show(`🎉 New High Score! ${score} points!`, 'success', 4000);
  }

  /**
   * Show game over notification
   */
  gameOver(score) {
    this.show(`😢 Game Over! Final Score: ${score}`, 'warning', 4000);
  }
}

// Create global instance
const notificationManager = new NotificationManager();

// Export for modular usage
if (typeof module !== 'undefined' && module.exports) {
  module.exports = NotificationManager;
}