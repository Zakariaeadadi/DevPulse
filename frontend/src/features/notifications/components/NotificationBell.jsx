import { useEffect, useState } from 'react';
import { Bell } from 'lucide-react';
import {
    getNotifications,
    getUnreadCount,
    markAsRead
} from '../../../services/notificationApi';

function NotificationBell() {
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [isOpen, setIsOpen] = useState(false);

    useEffect(() => {
    const fetchNotifications = async () => {
        try {
            const response = await getNotifications();
            console.log('Notifications:', response.data);
            setNotifications(response.data);
        } catch (error) {
            console.error('Notifications error:', error.response?.data || error);
        }

        try {
            const response = await getUnreadCount();
            console.log('Unread count:', response.data);
            setUnreadCount(response.data);
        } catch (error) {
            console.error('Unread count error:', error.response?.data || error);
        }
    };

    fetchNotifications();
}, []);

    const handleMarkAsRead = async (id) => {
        try {
            await markAsRead(id);

            setNotifications((previous) =>
                previous.map((notification) =>
                    notification.id === id
                        ? { ...notification, read: true }
                        : notification
                )
            );

            setUnreadCount((previous) => Math.max(0, previous - 1));
        } catch (error) {
            console.error('Unable to mark notification as read:', error);
        }
    };

    return (
        <div className="relative">
            <button
                type="button"
                onClick={() => setIsOpen((previous) => !previous)}
                className="relative rounded-xl border border-slate-200 bg-white p-3 text-slate-600 transition hover:bg-slate-50"
                aria-label="Notifications"
            >
                <Bell size={20} />

                {unreadCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-xs font-semibold text-white">
                        {unreadCount > 99 ? '99+' : unreadCount}
                    </span>
                )}
            </button>

            {isOpen && (
                <div className="absolute right-0 z-50 mt-3 w-80 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl sm:w-96">
                    <div className="border-b border-slate-100 px-4 py-3">
                        <h3 className="font-semibold text-slate-800">
                            Notifications
                        </h3>
                        <p className="text-xs text-slate-500">
                            {unreadCount} unread
                        </p>
                    </div>

                    <div className="max-h-96 overflow-y-auto">
                        {notifications.length === 0 ? (
                            <p className="p-6 text-center text-sm text-slate-500">
                                No notifications yet.
                            </p>
                        ) : (
                            notifications.map((notification) => (
                                <div
                                    key={notification.id}
                                    className={`border-b border-slate-100 p-4 transition hover:bg-slate-50 ${
                                        notification.read ? 'bg-white' : 'bg-blue-50/50'
                                    }`}
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div>
                                            <p className="text-sm font-semibold text-slate-800">
                                                {notification.title}
                                            </p>

                                            <p className="mt-1 text-sm text-slate-600">
                                                {notification.message}
                                            </p>

                                            <p className="mt-2 text-xs text-slate-400">
                                                {new Date(notification.createdAt).toLocaleString()}
                                            </p>
                                        </div>

                                        {!notification.read && (
                                            <button
                                                type="button"
                                                onClick={() => handleMarkAsRead(notification.id)}
                                                className="shrink-0 text-xs font-medium text-blue-600 hover:text-blue-800"
                                            >
                                                Mark as read
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

export default NotificationBell;