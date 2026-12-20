
import { useParams, useNavigate } from 'react-router-dom';
import { useEffect, useState, useMemo } from 'react';

import { getMyEndpointById } from '../../../services/endpointApi';
import {
    getStatistics,
    getHistory,
    getLatestResult
} from '../../../services/monitoringApi';

import ResponseTimeChart from '../components/ResponseTimeChart';
import MonitoringHistory from '../components/MonitoringHistory';
import StatsCards from '../components/StatsCards';

import {
    ArrowLeft,
    RefreshCw,
    ExternalLink,
    Activity,
    Clock,
    CalendarDays
} from 'lucide-react';

function EndpointDetailsPage() {

    const { id } = useParams();
    const navigate = useNavigate();

    const [endpoint, setEndpoint] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [stats, setStats] = useState(null);
    const [statsLoading, setStatsLoading] = useState(true);
    const [statsError, setStatsError] = useState('');

    const [history, setHistory] = useState([]);
    const [historyLoading, setHistoryLoading] = useState(true);
    const [historyError, setHistoryError] = useState('');

    const [latestResult, setLatestResult] = useState(null);
    const [latestLoading, setLatestLoading] = useState(true);
    const [latestError, setLatestError] = useState('');

    const [refreshKey, setRefreshKey] = useState(0);
    const [period, setPeriod] = useState('7d');

    const filteredHistory = useMemo(() => {
        const durations = {
            '24h': 24 * 60 * 60 * 1000,
            '7d': 7 * 24 * 60 * 60 * 1000,
            '30d': 30 * 24 * 60 * 60 * 1000,
        };

        const end = Date.now();
        const start = end - durations[period];

        return history.filter((item) => {
            const checkedAt = new Date(item.checkedAt).getTime();
            return checkedAt >= start && checkedAt <= end;
        });
    }, [history, period]);

    useEffect(() => {
        const fetchEndpoint = async () => {
            try {
                setLoading(true);
                setError('');

                const response = await getMyEndpointById(id);
                setEndpoint(response.data);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    'Impossible de récupérer cet endpoint.'
                );
            } finally {
                setLoading(false);
            }
        };

        fetchEndpoint();
    }, [id]);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                setStatsLoading(true);
                setStatsError('');

                const end = new Date(Date.now() - 5000);

                const durations = {
                    '24h': 24 * 60 * 60 * 1000,
                    '7d': 7 * 24 * 60 * 60 * 1000,
                    '30d': 30 * 24 * 60 * 60 * 1000,
                };

                const start = new Date(end.getTime() - durations[period]);

                const response = await getStatistics(id, {
                    start: start.toISOString(),
                    end: end.toISOString(),
                });

                setStats(response.data);
            } catch (err) {
                setStatsError(
                    err.response?.data?.message ||
                    'Impossible de récupérer les statistiques.'
                );
            } finally {
                setStatsLoading(false);
            }
        };

        fetchStats();
    }, [id, period, refreshKey]);

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                setHistoryLoading(true);
                setHistoryError('');

                const response = await getHistory(id);
                setHistory(response.data);
            } catch (err) {
                setHistoryError(
                    err.response?.data?.message ||
                    'Impossible de récupérer l’historique.'
                );
            } finally {
                setHistoryLoading(false);
            }
        };

        fetchHistory();
    }, [id, refreshKey]);

    useEffect(() => {
        const fetchLatestResult = async () => {
            try {
                setLatestLoading(true);
                setLatestError('');

                const response = await getLatestResult(id);
                setLatestResult(response.data || null);
            } catch (err) {
                setLatestError(
                    err.response?.data?.message ||
                    'Impossible de récupérer le statut.'
                );
            } finally {
                setLatestLoading(false);
            }
        };

        fetchLatestResult();
    }, [id, refreshKey]);

    if (loading) {
        return (
            <div className="flex min-h-64 items-center justify-center">
                <p className="text-sm text-slate-500">
                    Chargement de l'endpoint...
                </p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="rounded-xl border border-red-200 bg-red-50 p-5">
                <p className="text-sm text-red-600">{error}</p>

                <button
                    onClick={() => navigate('/dashboard')}
                    className="mt-4 text-sm font-medium text-red-700 hover:underline"
                >
                    Retour au Dashboard
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-6">

            {/* Header actions */}
            <div className="flex flex-wrap items-center justify-between gap-3">

                <button
                    onClick={() => navigate('/dashboard')}
                    className="flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-blue-600"
                >
                    <ArrowLeft size={18} />
                    Retour au Dashboard
                </button>

                <button
                    onClick={() => setRefreshKey(previous => previous + 1)}
                    className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700"
                >
                    <RefreshCw size={16} />
                    Actualiser
                </button>
            </div>

            {/* Endpoint information */}
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">

                <div className="flex flex-wrap items-start justify-between gap-4">

                    <div className="min-w-0">

                        <div className="mb-2 flex items-center gap-2">
                            <Activity size={20} className="text-blue-600" />

                            <span className="text-sm font-medium text-slate-500">
                                Endpoint Details
                            </span>
                        </div>

                        <h1 className="text-2xl font-bold text-slate-800">
                            {endpoint.name}
                        </h1>

                        <a
                            href={endpoint.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-2 inline-flex max-w-full items-center gap-2 break-all text-sm text-blue-600 transition hover:text-blue-800"
                        >
                            {endpoint.url}
                            <ExternalLink size={14} className="shrink-0" />
                        </a>

                    </div>

                    <div>
                        {latestLoading ? (
                            <span className="rounded-full bg-slate-100 px-3 py-1.5 text-sm font-medium text-slate-500">
                                Vérification...
                            </span>
                        ) : latestError ? (
                            <span className="rounded-full bg-red-100 px-3 py-1.5 text-sm font-medium text-red-700">
                                Erreur de statut
                            </span>
                        ) : latestResult === null ? (
                            <span className="rounded-full bg-slate-100 px-3 py-1.5 text-sm font-medium text-slate-600">
                                UNKNOWN
                            </span>
                        ) : latestResult.success ? (
                            <span className="rounded-full bg-green-100 px-3 py-1.5 text-sm font-semibold text-green-700">
                                ● UP
                            </span>
                        ) : (
                            <span className="rounded-full bg-red-100 px-3 py-1.5 text-sm font-semibold text-red-700">
                                ● DOWN
                            </span>
                        )}
                    </div>

                </div>

                <div className="mt-5 flex flex-wrap items-center gap-5 border-t border-slate-100 pt-4">

                    <div className="flex items-center gap-2 text-sm text-slate-500">
                        <span className="font-medium text-slate-700">
                            Endpoint ID:
                        </span>
                        {endpoint.id}
                    </div>

                    {latestResult?.checkedAt && (
                        <div className="flex items-center gap-2 text-sm text-slate-500">
                            <Clock size={15} />
                            Dernière vérification:

                            {new Date(latestResult.checkedAt).toLocaleString()}
                        </div>
                    )}

                </div>

            </div>

            {/* Statistics */}
            <section className="space-y-4">

                <div className="flex items-center gap-2">
                    <Activity size={19} className="text-blue-600" />

                    <h2 className="text-lg font-semibold text-slate-800">
                        Monitoring Overview
                    </h2>
                </div>

                {statsLoading ? (
                    <p className="text-sm text-slate-500">
                        Chargement des statistiques...
                    </p>
                ) : statsError ? (
                    <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                        {statsError}
                    </p>
                ) : stats ? (
                    <StatsCards stats={stats} />
                ) : null}

            </section>

            {/* Period selector */}
            <section className="flex flex-wrap items-center justify-between gap-3">

                <div className="flex items-center gap-2">
                    <CalendarDays size={19} className="text-blue-600" />

                    <h2 className="text-lg font-semibold text-slate-800">
                        Monitoring History
                    </h2>
                </div>

                <div className="flex flex-wrap gap-2">

                    {[
                        { label: '24 Hours', value: '24h' },
                        { label: '7 Days', value: '7d' },
                        { label: '30 Days', value: '30d' },
                    ].map((item) => (
                        <button
                            key={item.value}
                            onClick={() => setPeriod(item.value)}
                            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                                period === item.value
                                    ? 'bg-blue-600 text-white shadow-sm'
                                    : 'border border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:bg-blue-50'
                            }`}
                        >
                            {item.label}
                        </button>
                    ))}

                </div>

            </section>

            {/* Response time chart */}
            {historyLoading ? (
                <div className="rounded-xl border border-slate-200 bg-white p-6">
                    <p className="text-sm text-slate-500">
                        Chargement du graphique...
                    </p>
                </div>
            ) : historyError ? (
                <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                    {historyError}
                </p>
            ) : (
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <h3 className="mb-5 text-base font-semibold text-slate-800">
                        Response Time
                    </h3>

                    <ResponseTimeChart history={filteredHistory} />
                </div>
            )}

            {/* Monitoring history table */}
            {historyLoading ? (
                <div className="rounded-xl border border-slate-200 bg-white p-6">
                    <p className="text-sm text-slate-500">
                        Chargement de l'historique...
                    </p>
                </div>
            ) : historyError ? (
                <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                    {historyError}
                </p>
            ) : (
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">

                    <MonitoringHistory history={filteredHistory} />
                </div>
            )}

        </div>
    );
}

export default EndpointDetailsPage;
