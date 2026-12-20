import { useState, useEffect, useCallback } from 'react';
import { Activity, RefreshCw, Clock } from 'lucide-react';

import { getMyEndpoints } from '../../../services/endpointApi';
import { getHistory } from '../../../services/monitoringApi';

import ResponseTimeChart from '../components/ResponseTimeChart';
import MonitoringHistory from '../components/MonitoringHistory';

function MonitoringPage() {
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [period, setPeriod] = useState('7');

    const fetchMonitoringData = useCallback(async () => {
        try {
            setLoading(true);
            setError('');

            const endpointsResponse = await getMyEndpoints();
            const endpoints = endpointsResponse.data;

            const results = await Promise.allSettled(
                endpoints.map(async (endpoint) => {
                    const response = await getHistory(endpoint.id);

                    return response.data.map((item) => ({
                        ...item,
                        endpointName: endpoint.name,
                        endpointId: endpoint.id,
                    }));
                })
            );

            const allHistory = results
                .filter((result) => result.status === 'fulfilled')
                .flatMap((result) => result.value);

            const startDate = Date.now() - Number(period) * 24 * 60 * 60 * 1000;

            const filteredHistory = allHistory.filter(
                (item) => new Date(item.checkedAt).getTime() >= startDate
            );

            setHistory(filteredHistory);
        } catch (err) {
            console.error(err);
            setError('Unable to load monitoring data.');
        } finally {
            setLoading(false);
        }
    }, [period]);

    useEffect(() => {
        fetchMonitoringData();
    }, [fetchMonitoringData]);

    const successfulChecks = history.filter((item) => item.success).length;
    const failedChecks = history.length - successfulChecks;

    return (
        <div className="space-y-6">

            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">
                        Monitoring
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Monitor the performance and history of your endpoints.
                    </p>
                </div>

                <button
                    onClick={fetchMonitoringData}
                    disabled={loading}
                    className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                    <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
                    Refresh
                </button>
            </div>

            {/* Period filter */}
            <div className="flex flex-wrap items-center gap-3">
                <Clock size={18} className="text-slate-500" />

                {[
                    { label: '24 Hours', value: '1' },
                    { label: '7 Days', value: '7' },
                    { label: '30 Days', value: '30' },
                ].map((option) => (
                    <button
                        key={option.value}
                        onClick={() => setPeriod(option.value)}
                        className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                            period === option.value
                                ? 'bg-indigo-600 text-white'
                                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                        }`}
                    >
                        {option.label}
                    </button>
                ))}
            </div>

            {error && (
                <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
                    {error}
                </div>
            )}

            {loading ? (
                <div className="flex h-64 items-center justify-center">
                    <RefreshCw className="animate-spin text-indigo-600" size={28} />
                </div>
            ) : (
                <>
                    {/* Statistics */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <div className="rounded-xl border border-slate-200 bg-white p-5">
                            <p className="text-sm text-slate-500">Total Checks</p>
                            <p className="mt-2 text-2xl font-bold text-slate-800">
                                {history.length}
                            </p>
                        </div>

                        <div className="rounded-xl border border-slate-200 bg-white p-5">
                            <p className="text-sm text-slate-500">Successful Checks</p>
                            <p className="mt-2 text-2xl font-bold text-green-600">
                                {successfulChecks}
                            </p>
                        </div>

                        <div className="rounded-xl border border-slate-200 bg-white p-5">
                            <p className="text-sm text-slate-500">Failed Checks</p>
                            <p className="mt-2 text-2xl font-bold text-red-600">
                                {failedChecks}
                            </p>
                        </div>
                    </div>

                    {/* Response time chart */}
                    <div className="rounded-xl border border-slate-200 bg-white p-6">
                        <div className="mb-5 flex items-center gap-2">
                            <Activity size={19} className="text-indigo-600" />
                            <h2 className="text-lg font-semibold text-slate-800">
                                Response Time Overview
                            </h2>
                        </div>

                        <ResponseTimeChart history={history} />
                    </div>

                    {/* History */}
                    <div className="rounded-xl border border-slate-200 bg-white p-6">
                        <MonitoringHistory history={history} />
                    </div>
                </>
            )}
        </div>
    );
}

export default MonitoringPage;
