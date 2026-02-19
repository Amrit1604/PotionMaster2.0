import { useEffect, useState } from 'react';
import '../styles/SystemNotification.css';

export interface Notification {
  id: string;
  type: 'level-up' | 'quest-complete' | 'achievement' | 'item-acquired' | 'daily-quest' | 'system';
  title: string;
  message: string;
  icon?: string;
  autoClose?: boolean;
  duration?: number;
}

interface SystemNotificationProps {
  notifications: Notification[];
  onClose: (id: string) => void;
}

export const SystemNotification: React.FC<SystemNotificationProps> = ({ notifications, onClose }) => {
  const [visible, setVisible] = useState<Record<string, boolean>>({});

  useEffect(() => {
    notifications.forEach(notif => {
      setVisible(prev => ({ ...prev, [notif.id]: true }));
      
      if (notif.autoClose !== false) {
        const duration = notif.duration || 4000;
        setTimeout(() => {
          setVisible(prev => ({ ...prev, [notif.id]: false }));
          setTimeout(() => onClose(notif.id), 300);
        }, duration);
      }
    });
  }, [notifications, onClose]);

  const getIcon = (notification: Notification) => {
    if (notification.icon) return notification.icon;
    
    switch (notification.type) {
      case 'level-up': return '⬆️';
      case 'quest-complete': return '✅';
      case 'achievement': return '🏆';
      case 'item-acquired': return '📦';
      case 'daily-quest': return '📅';
      default: return '📢';
    }
  };

  return (
    <div className="system-notifications">
      {notifications.map(notif => (
        <div
          key={notif.id}
          className={`system-notif system-notif-${notif.type} ${visible[notif.id] ? 'visible' : ''}`}
        >
          <div className="notif-glow"></div>
          <div className="notif-icon">{getIcon(notif)}</div>
          <div className="notif-content">
            <div className="notif-title">{notif.title}</div>
            <div className="notif-message">{notif.message}</div>
          </div>
          <button className="notif-close" onClick={() => onClose(notif.id)}>×</button>
        </div>
      ))}
    </div>
  );
};
