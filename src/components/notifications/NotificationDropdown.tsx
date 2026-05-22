import { useRef, useEffect } from 'react';
import { gsap } from 'gsap';
import { Bell, CheckCheck, Briefcase, TrendingUp, Eye, Star, Info } from 'lucide-react';
import { useJobs } from '../../contexts/JobsContext';
import { Notification } from '../../types';
import { Button } from '../ui/Button';

interface NotificationDropdownProps {
  isOpen: boolean;
  onClose: () => void;
}

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

function NotifIcon({ type }: { type: Notification['type'] }) {
  const classes = 'w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0';
  if (type === 'application') return <div className={`${classes} bg-blue-50`}><Briefcase size={14} className="text-blue-500" /></div>;
  if (type === 'status_change') return <div className={`${classes} bg-amber-50`}><TrendingUp size={14} className="text-amber-500" /></div>;
  if (type === 'view') return <div className={`${classes} bg-slate-100`}><Eye size={14} className="text-slate-500" /></div>;
  if (type === 'success') return <div className={`${classes} bg-emerald-50`}><Star size={14} className="text-emerald-500" /></div>;
  return <div className={`${classes} bg-slate-100`}><Info size={14} className="text-slate-500" /></div>;
}

export function NotificationDropdown({ isOpen, onClose }: NotificationDropdownProps) {
  const { notifications, markNotificationRead, markAllRead, unreadCount } = useJobs();
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      gsap.fromTo(dropdownRef.current,
        { opacity: 0, y: -8, scale: 0.97 },
        { opacity: 1, y: 0, scale: 1, duration: 0.2, ease: 'back.out(1.4)' }
      );
    }
  }, [isOpen]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    if (isOpen) document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      ref={dropdownRef}
      className="absolute right-0 top-full mt-2 w-96 bg-white rounded-2xl shadow-xl border border-slate-100 z-50 overflow-hidden"
    >
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <Bell size={15} className="text-slate-700" />
          <span className="text-sm font-semibold text-slate-900">Notifications</span>
          {unreadCount > 0 && (
            <span className="bg-emerald-500 text-white text-xs font-medium px-1.5 py-0.5 rounded-full">
              {unreadCount}
            </span>
          )}
        </div>
        {unreadCount > 0 && (
          <Button variant="ghost" size="sm" onClick={markAllRead}>
            <CheckCheck size={13} />
            Mark all read
          </Button>
        )}
      </div>

      <div className="max-h-80 overflow-y-auto divide-y divide-slate-50">
        {notifications.length === 0 && (
          <div className="px-4 py-10 text-center">
            <Bell size={24} className="text-slate-300 mx-auto mb-2" />
            <p className="text-sm text-slate-400">No notifications yet</p>
          </div>
        )}
        {notifications.map(n => (
          <button
            key={n.id}
            onClick={() => markNotificationRead(n.id)}
            className={[
              'w-full flex items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-50',
              !n.is_read ? 'bg-emerald-50/40' : '',
            ].join(' ')}
          >
            <NotifIcon type={n.type} />
            <div className="flex-1 min-w-0">
              <p className={`text-sm leading-snug ${!n.is_read ? 'font-medium text-slate-900' : 'text-slate-700'}`}>
                {n.title}
              </p>
              <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{n.body}</p>
              <p className="text-xs text-slate-400 mt-1">{timeAgo(n.created_at)}</p>
            </div>
            {!n.is_read && (
              <div className="w-2 h-2 rounded-full bg-emerald-500 mt-1 flex-shrink-0" />
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
