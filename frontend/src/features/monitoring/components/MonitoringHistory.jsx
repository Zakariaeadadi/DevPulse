
import { useState, useEffect } from 'react';

import {
    Activity,
    CheckCircle2,
    XCircle,
    ChevronLeft,
    ChevronRight
} from 'lucide-react';

function MonitoringHistory({ history }) {

    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    const sortedHistory = [...history].sort(
        (a, b) => new Date(b.checkedAt) - new Date(a.checkedAt)
    );

    const totalPages = Math.ceil(sortedHistory.length / itemsPerPage);

    const startIndex = (currentPage - 1) * itemsPerPage;

    const currentHistory = sortedHistory.slice(
        startIndex,
        startIndex + itemsPerPage
    );

    useEffect(() => {
        setCurrentPage(1);
    }, [history]);

    return (
        <div>

            {/* Header */}
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">

                <div className="flex items-center gap-2">
                    <Activity size={19} className="text-blue-600" />

                    <h2 className="text-lg font-semibold text-slate-800">
                        Monitoring History
                    </h2>
                </div>

                <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                    {sortedHistory.length} Checks
                </span>

            </div>

            {/* Empty state */}
            {sortedHistory.length === 0 ? (

                <div className="flex h-48 flex-col items-center justify-center gap-2">
                    <Activity size={32} className="text-slate-300" />

                    <p className="text-sm font-medium text-slate-600">
                        No monitoring history available
                    </p>

                    <p className="text-xs text-slate-400">
                        Monitoring results will appear here.
                    </p>
                </div>

            ) : (

                <div>

                    {/* Table */}
                    <div className="overflow-x-auto">

                        <table className="w-full text-left text-sm">

                            <thead>
                                <tr className="border-b border-slate-200 bg-slate-50 text-slate-500">

                                    <th className="px-4 py-3 font-medium">
                                        Endpoint
                                    </th>

                                    <th className="px-4 py-3 font-medium">
                                        Status
                                    </th>

                                    <th className="px-4 py-3 font-medium">
                                        HTTP Code
                                    </th>

                                    <th className="px-4 py-3 font-medium">
                                        Response Time
                                    </th>

                                    <th className="px-4 py-3 font-medium">
                                        Date
                                    </th>

                                </tr>
                            </thead>

                            <tbody>

                                {currentHistory.map((item) => (

                                    <tr
                                        key={item.id}
                                        className="border-b border-slate-100 transition hover:bg-slate-50"
                                    >

                                        {/* Endpoint */}
                                        <td className="px-4 py-4">
                                            <span className="font-medium text-slate-800">
                                                {item.endpointName || 'Unknown'}
                                            </span>
                                        </td>

                                        {/* Status */}
                                        <td className="px-4 py-4">

                                            <span
                                                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                                                    item.success
                                                        ? 'bg-green-100 text-green-700'
                                                        : 'bg-red-100 text-red-700'
                                                }`}
                                            >

                                                {item.success ? (
                                                    <CheckCircle2 size={13} />
                                                ) : (
                                                    <XCircle size={13} />
                                                )}

                                                {item.success ? 'UP' : 'DOWN'}

                                            </span>

                                        </td>

                                        {/* HTTP Code */}
                                        <td className="px-4 py-4 font-medium text-slate-700">
                                            {item.statusCode ?? '—'}
                                        </td>

                                        {/* Response Time */}
                                        <td className="px-4 py-4 text-slate-700">
                                            {item.responseTime >= 0
                                                ? `${item.responseTime} ms`
                                                : '—'}
                                        </td>

                                        {/* Date */}
                                        <td className="px-4 py-4 text-slate-500">
                                            {new Date(item.checkedAt).toLocaleString()}
                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                    {/* Pagination */}
                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3">

                        <p className="text-sm text-slate-500">
                            Showing{' '}
                            {startIndex + 1}–
                            {Math.min(
                                startIndex + itemsPerPage,
                                sortedHistory.length
                            )}
                            {' '}of {sortedHistory.length}
                        </p>

                        <div className="flex items-center gap-2">

                            <button
                                onClick={() => setCurrentPage(previous => previous - 1)}
                                disabled={currentPage === 1}
                                className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <ChevronLeft size={16} />
                                Previous
                            </button>

                            <span className="px-2 text-sm font-medium text-slate-600">
                                {currentPage} / {totalPages}
                            </span>

                            <button
                                onClick={() => setCurrentPage(previous => previous + 1)}
                                disabled={currentPage === totalPages}
                                className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                Next
                                <ChevronRight size={16} />
                            </button>

                        </div>

                    </div>

                </div>

            )}

        </div>
    );
}

export default MonitoringHistory;
