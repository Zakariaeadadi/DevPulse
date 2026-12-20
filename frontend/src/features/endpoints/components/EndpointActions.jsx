import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate } from "react-router-dom";
import { MoreHorizontal, Pencil, Trash2, Eye } from 'lucide-react';

function EndpointActions({ endpointId, onUpdate, onDelete }) {

    const navigate = useNavigate();
    const [isOpen, setIsOpen] = useState(false);
    const [position, setPosition] = useState({ top: 0, left: 0 });

    const buttonRef = useRef(null);
    const menuRef = useRef(null);

    const handleToggle = () => {
        if (isOpen) {
            setIsOpen(false);
            return;
        }

        const rect = buttonRef.current.getBoundingClientRect();

        setPosition({
            top: rect.bottom + 6,
            left: Math.min(
                rect.right - 160,
                window.innerWidth - 168
            ),
        });

        setIsOpen(true);
    };

    useEffect(() => {
        if (!isOpen) return;

        const handleClickOutside = (event) => {
            if (
                !buttonRef.current?.contains(event.target) &&
                !menuRef.current?.contains(event.target)
            ) {
                setIsOpen(false);
            }
        };

        const handleScroll = () => setIsOpen(false);

        document.addEventListener('pointerdown', handleClickOutside);
        window.addEventListener('scroll', handleScroll, true);

        return () => {
            document.removeEventListener('pointerdown', handleClickOutside);
            window.removeEventListener('scroll', handleScroll, true);
        };
    }, [isOpen]);

    const handleUpdate = () => {
        setIsOpen(false);
        onUpdate(endpointId);
    };

    const handleDelete = () => {
        setIsOpen(false);
        onDelete(endpointId);
    };

    const handleViewDetails = () => {
        setIsOpen(false);
        navigate(`/dashboard/endpoints/${endpointId}`);
    };

    return (
        <>
            <button
                ref={buttonRef}
                type="button"
                onClick={handleToggle}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
                title="More actions"
                aria-label="More actions"
                aria-expanded={isOpen}
            >
                <MoreHorizontal size={20} />
            </button>

            {isOpen && createPortal(
                <div
                    ref={menuRef}
                    style={{
                        position: 'fixed',
                        top: position.top,
                        left: position.left,
                        width: '160px',
                    }}
                    className="z-[9999] rounded-xl border border-slate-200 bg-white p-1 shadow-xl dark:border-slate-700 dark:bg-slate-800"
                >
                    <button
                        type="button"
                        onClick={handleViewDetails}
                        className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20"
                    >
                        <Eye size={16} />
                        View Details
                    </button>
                    <button
                        type="button"
                        onClick={handleUpdate}
                        className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-700"
                    >
                        <Pencil size={16} />
                        Update
                    </button>

                    <button
                        type="button"
                        onClick={handleDelete}
                        className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                    >
                        <Trash2 size={16} />
                        Delete
                    </button>
                </div>,
                document.body
            )}
        </>
    );
}

export default EndpointActions;