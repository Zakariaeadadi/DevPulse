import { useState, useEffect, useRef } from 'react';
import { useOutletContext } from 'react-router-dom';

import { getMyEndpoints } from '../../../services/endpointApi';
import { getStatistics, getLatestResult} from '../../../services/monitoringApi';

import AddEndpointModal from '../components/AddEndpointModal';
import EndpointActions from '../components/EndpointActions';
import UpdateEndpointModal from '../components/UpdateEndpointModal';
import DeleteEndpointModal from '../components/DeleteEndpointModal';

import {
    Activity,
    Server,
    CheckCircle2,
    AlertTriangle,
    RefreshCw,
    Plus,
    Globe,
    Clock3,
    XCircle,
    ExternalLink,
    Search
} from 'lucide-react';

function DashboardPage() {

    const { searchQuery } = useOutletContext();

    const [stats, setStats] = useState({
        totalChecks: 0,
        successfulChecks: 0,
        failedChecks: 0,
        uptimePercentage: 0,
    });

    const [endpoints, setEndpoints] = useState([]);
    const [endpointDetails, setEndpointDetails] = useState([]);

    const [endpointsError, setEndpointsError] = useState('');
    const [statsError, setStatsError] = useState('');

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedEndpoint, setSelectedEndpoint] = useState(null);
    const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
    const [endpointToDelete, setEndpointToDelete] = useState(null);

    const [refreshKey, setRefreshKey] = useState(0);

    const [endpointsLoading, setEndpointsLoading] = useState(true);
    const [endpointsRefreshing, setEndpointsRefreshing] = useState(false);
    const [statsLoading, setStatsLoading] = useState(true);
    const [statsRefreshing, setStatsRefreshing] = useState(false);

    const hasLoadedEndpoints = useRef(false);
    const hasLoadedStats = useRef(false);

    const isRefreshing =endpointsRefreshing || statsRefreshing;

    const statCards = [
        {
            title: 'Total Endpoints',
            value: endpoints.length,
            icon: Server,
            color: 'blue',
            description: 'Monitored services',
        },
        {
            title: 'Uptime',
            value: `${stats.uptimePercentage.toFixed(2)}%`,
            icon: CheckCircle2,
            color: 'green',
            description: 'Overall availability',
        },
        {
            title: 'Total Checks',
            value: stats.totalChecks,
            icon: Activity,
            color: 'indigo',
            description: 'Last 7 days',
        },
        {
            title: 'Failed Checks',
            value: stats.failedChecks,
            icon: AlertTriangle,
            color: 'red',
            description: 'Last 7 days',
        },
    ];

    // Fetch endpoints
    useEffect(() => {

        let cancelled = false;

        const fetchEndpoints = async () => {

            if (hasLoadedEndpoints.current) {
                setEndpointsRefreshing(true);
            } else {
                setEndpointsLoading(true);
            }

            try {
                const response = await getMyEndpoints();

                if (!cancelled) {
                    setEndpoints(response.data);
                    setEndpointsError('');
                    hasLoadedEndpoints.current = true;
                }

            } catch (error) {

                if (!cancelled) {
                    setEndpointsError(
                        error.response?.data?.message ||
                        'Something went wrong. Please try again.'
                    );
                }

            } finally {

                if (!cancelled) {
                    setEndpointsLoading(false);
                    setEndpointsRefreshing(false);
                }
            }
        };

        fetchEndpoints();

        return () => {
            cancelled = true;
        };

    }, [refreshKey]);

    // Fetch statistics and latest results
    useEffect(() => {

        if (endpointsLoading) return;

        if (endpointsError) {
            setStatsLoading(false);
            setStatsRefreshing(false);
            return;
        }

        let cancelled = false;

        const fetchEndpointsStatistics = async () => {

            if (hasLoadedStats.current) {
                setStatsRefreshing(true);
            } else {
                setStatsLoading(true);
            }

            setStatsError('');

            try {

                const end = new Date().toISOString();

                const start = new Date(
                    Date.now() - 7 * 24 * 60 * 60 * 1000
                ).toISOString();

                if (endpoints.length === 0) {

                    if (!cancelled) {
                        setStats({
                            totalChecks: 0,
                            successfulChecks: 0,
                            failedChecks: 0,
                            uptimePercentage: 0,
                        });

                        setEndpointDetails([]);
                        setStatsError('');
                        hasLoadedStats.current = true;
                    }

                    return;
                }

                const results = await Promise.allSettled(
                    endpoints.map(async (endpoint) => {

                        const [statsResult, latestResult] =
                            await Promise.allSettled([
                                getStatistics(endpoint.id, { start, end }),
                                getLatestResult(endpoint.id)
                            ]);

                        return {
                            endpoint,
                            statsResult,
                            latestResult,
                        };
                    })
                );

                if (cancelled) return;

                const details = results.map((result, index) => {

                    const endpoint = endpoints[index];

                    const previousDetail = endpointDetails.find(
                        (detail) => detail.id === endpoint.id
                    );

                    if (result.status === 'rejected') {
                        return {
                            ...endpoint,
                            totalChecks: previousDetail?.totalChecks ?? 0,
                            successfulChecks: previousDetail?.successfulChecks ?? 0,
                            failedChecks: previousDetail?.failedChecks ?? 0,
                            uptimePercentage: previousDetail?.uptimePercentage ?? 0,
                            latestResult: previousDetail?.latestResult ?? null,
                            statsLoadError: true,
                            latestLoadError: true,
                        };
                    }

                    const { statsResult, latestResult } = result.value;

                    const statsSucceeded =
                        statsResult.status === 'fulfilled';

                    const latestSucceeded =
                        latestResult.status === 'fulfilled';

                    return {
                        ...endpoint,

                        totalChecks: statsSucceeded
                            ? statsResult.value.data.totalChecks
                            : previousDetail?.totalChecks ?? 0,

                        successfulChecks: statsSucceeded
                            ? statsResult.value.data.successfulChecks
                            : previousDetail?.successfulChecks ?? 0,

                        failedChecks: statsSucceeded
                            ? statsResult.value.data.failedChecks
                            : previousDetail?.failedChecks ?? 0,

                        uptimePercentage: statsSucceeded
                            ? statsResult.value.data.uptimePercentage
                            : previousDetail?.uptimePercentage ?? 0,

                        latestResult: latestSucceeded
                            ? latestResult.value.data || null
                            : previousDetail?.latestResult ?? null,

                        statsLoadError: !statsSucceeded,
                        latestLoadError: !latestSucceeded,
                    };
                });

                const hasErrors = details.some(
                    (detail) =>
                        detail.statsLoadError || detail.latestLoadError
                );

                if (hasErrors) {
                    setStatsError(
                        'Some endpoint data could not be updated. Previous data has been retained when available.'
                    );
                } else {
                    setStatsError('');
                }

                const totalChecks = details.reduce(
                    (total, item) => total + item.totalChecks,
                    0
                );

                const successfulChecks = details.reduce(
                    (total, item) => total + item.successfulChecks,
                    0
                );

                const failedChecks = details.reduce(
                    (total, item) => total + item.failedChecks,
                    0
                );

                const uptimePercentage = totalChecks === 0
                    ? 0
                    : (successfulChecks / totalChecks) * 100;

                setStats({
                    totalChecks,
                    successfulChecks,
                    failedChecks,
                    uptimePercentage,
                });

                setEndpointDetails(details);
                hasLoadedStats.current = true;

            } catch (error) {

                if (!cancelled) {
                    setStatsError(
                        error.response?.data?.message ||
                        'Unable to load statistics. Please try again.'
                    );
                }

            } finally {

                if (!cancelled) {
                    setStatsLoading(false);
                    setStatsRefreshing(false);
                }
            }
        };

        fetchEndpointsStatistics();

        return () => {
            cancelled = true;
        };

    }, [endpoints, endpointsLoading, endpointsError]);

    // Automatic refresh every 60 seconds
    useEffect(() => {

        const intervalId = setInterval(() => {
            setRefreshKey((prev) => prev + 1);
        }, 60000);

        return () => clearInterval(intervalId);

    }, []);

    // Manual refresh
    const handleRefresh = () => {
        setRefreshKey((prev) => prev + 1);
    };

    // Update endpoint
    const handleUpdate = (id) => {

        const endpoint = endpoints.find(
            (item) => item.id === id
        );

        if (!endpoint) return;

        setSelectedEndpoint(endpoint);
        setIsUpdateModalOpen(true);
    };

    const handleUpdateSuccess = (updatedEndpoint) => {

        setEndpoints((prev) =>
            prev.map((endpoint) =>
                endpoint.id === updatedEndpoint.id
                    ? updatedEndpoint
                    : endpoint
            )
        );

        setIsUpdateModalOpen(false);
        setSelectedEndpoint(null);
    };

    // Delete endpoint
    const handleDelete = (id) => {

        const endpoint = endpoints.find(
            (item) => item.id === id
        );

        if (!endpoint) return;

        setEndpointToDelete(endpoint);
    };

    const handleDeleteSuccess = () => {

        setEndpoints((prev) =>
            prev.filter(
                (endpoint) => endpoint.id !== endpointToDelete.id
            )
        );

        setEndpointDetails((prev) =>
            prev.filter(
                (endpoint) => endpoint.id !== endpointToDelete.id
            )
        );

        setEndpointToDelete(null);
    };

    // Add endpoint
    const handleSuccess = (newEndpoint) => {

        setIsModalOpen(false);

        setEndpoints((prev) => [...prev, newEndpoint]);
    };

    const getStatusBadge = (endpoint) => {

        if (endpoint.latestResult === null) {
            return (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-500">
                    <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
                    Not checked
                </span>
            );
        }

        if (endpoint.latestResult.success) {
            return (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-700 ring-1 ring-inset ring-green-200">
                    <CheckCircle2 size={13} />
                    UP
                </span>
            );
        }

        return (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 ring-1 ring-inset ring-red-200">
                <XCircle size={13} />
                DOWN
            </span>
        );
    };

    const filteredEndpoints = endpointDetails.filter((endpoint) => {
        const query = searchQuery.trim().toLowerCase();

        const name = String(endpoint.name ?? '').toLowerCase();
        const url = String(endpoint.url ?? '').toLowerCase();

        return name.includes(query) || url.includes(query);
    });

    return (

        <div className="space-y-8">

            {/* Modals */}
            {isModalOpen && (
                <AddEndpointModal
                    onClose={() => setIsModalOpen(false)}
                    onSuccess={handleSuccess}
                />
            )}

            {isUpdateModalOpen && selectedEndpoint && (
                <UpdateEndpointModal
                    endpoint={selectedEndpoint}
                    onClose={() => {
                        setIsUpdateModalOpen(false);
                        setSelectedEndpoint(null);
                    }}
                    onSuccess={handleUpdateSuccess}
                />
            )}

            {endpointToDelete && (
                <DeleteEndpointModal
                    endpoint={endpointToDelete}
                    onClose={() => setEndpointToDelete(null)}
                    onSuccess={handleDeleteSuccess}
                />
            )}

            {/* Page Header */}
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">

                <div>
                    <div className="mb-2 flex items-center gap-2">
                        <span className="rounded-lg bg-blue-50 p-2 text-blue-600">
                            <Activity size={20} />
                        </span>
                        <span className="text-sm font-semibold uppercase tracking-wider text-blue-600">
                            Monitoring Overview
                        </span>
                    </div>

                    <h1 className="text-3xl font-bold tracking-tight text-slate-900">
                        Dashboard
                    </h1>

                    <p className="mt-2 text-sm text-slate-500">
                        Monitor your endpoints and track their performance.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => setIsModalOpen(true)}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                >
                    <Plus size={18} />
                    Add Endpoint
                </button>

            </div>

            {/* Statistics Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

                {statCards.map((stat) => {

                    const Icon = stat.icon;

                    const colorStyles = {
                        blue: 'bg-blue-50 text-blue-600',
                        green: 'bg-green-50 text-green-600',
                        indigo: 'bg-indigo-50 text-indigo-600',
                        red: 'bg-red-50 text-red-600',
                    };

                    const isLoading = stat.title === 'Total Endpoints'
                        ? endpointsLoading
                        : statsLoading;

                    return (
                        <div
                            key={stat.title}
                            className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-blue-200 hover:shadow-md"
                        >
                            <div className="flex items-start justify-between">

                                <div>
                                    <p className="text-sm font-medium text-slate-500">
                                        {stat.title}
                                    </p>

                                    <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
                                        {isLoading ? '...' : stat.value}
                                    </h2>

                                    <p className="mt-2 text-xs text-slate-400">
                                        {stat.description}
                                    </p>
                                </div>

                                <div className={`rounded-xl p-3 ${colorStyles[stat.color]}`}>
                                    <Icon size={22} />
                                </div>

                            </div>
                        </div>
                    );
                })}

            </div>

            {/* Errors */}
            {endpointsError && endpoints.length > 0 && (
                <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                    <AlertTriangle size={18} className="mt-0.5 shrink-0" />
                    <p>
                        Unable to refresh the endpoints list. Previous data is still displayed.
                    </p>
                </div>
            )}

            {statsError && (
                <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    <AlertTriangle size={18} className="mt-0.5 shrink-0" />
                    <p>{statsError}</p>
                </div>
            )}

            {/* Endpoints Table */}
            <div className="overflow-visible rounded-2xl border border-slate-200 bg-white shadow-sm">

                {/* Table Header */}
                <div className="flex flex-col justify-between gap-4 border-b border-slate-200 p-5 sm:flex-row sm:items-center">

                    <div>
                        <div className="flex items-center gap-2">
                            <Globe size={19} className="text-blue-600" />

                            <h2 className="text-lg font-semibold text-slate-900">
                                Monitored Endpoints
                            </h2>
                        </div>

                        <p className="mt-1 text-sm text-slate-500">
                            Current status of your monitored services.
                        </p>
                    </div>

                    <div className="flex items-center gap-3">

                        {isRefreshing && (
                            <span className="inline-flex items-center gap-2 text-xs font-medium text-blue-600">
                                <span className="h-2 w-2 animate-pulse rounded-full bg-blue-500" />
                                Updating...
                            </span>
                        )}

                        <button
                            type="button"
                            onClick={handleRefresh}
                            disabled={
                                statsLoading ||
                                statsRefreshing ||
                                endpointsLoading ||
                                endpointsRefreshing
                            }
                            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <RefreshCw
                                size={16}
                                className={isRefreshing ? 'animate-spin' : ''}
                            />
                            Refresh
                        </button>

                    </div>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">

                    <table className="w-full min-w-[900px] text-left text-sm">

                        <thead className="bg-slate-50">
                            <tr>
                                <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                                    Endpoint
                                </th>

                                <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                                    URL
                                </th>

                                <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                                    Created At
                                </th>

                                <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                                    Status
                                </th>

                                <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                                    Uptime
                                </th>

                                <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                                    Response Time
                                </th>

                                <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                                    Actions
                                </th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-100">

                            {/* Loading */}
                            {endpointsLoading || statsLoading ? (

                                <tr>
                                    <td colSpan="7" className="px-5 py-16 text-center">
                                        <div className="flex flex-col items-center gap-3">
                                            <RefreshCw size={24} className="animate-spin text-blue-500" />
                                            <p className="text-sm text-slate-500">
                                                Loading endpoints...
                                            </p>
                                        </div>
                                    </td>
                                </tr>

                            ) : endpointsError && endpoints.length === 0 ? (

                                <tr>
                                    <td colSpan="7" className="px-5 py-16 text-center">
                                        <AlertTriangle size={28} className="mx-auto mb-3 text-red-500" />
                                        <p className="font-medium text-red-600">
                                            {endpointsError}
                                        </p>
                                        <button
                                            type="button"
                                            onClick={handleRefresh}
                                            className="mt-3 text-sm font-medium text-blue-600 hover:underline"
                                        >
                                            Try again
                                        </button>
                                    </td>
                                </tr>

                            ) : endpoints.length === 0 ? (

                                <tr>
                                    <td colSpan="7" className="px-5 py-16 text-center">
                                        <div className="mx-auto flex max-w-sm flex-col items-center">
                                            <div className="rounded-2xl bg-blue-50 p-4 text-blue-600">
                                                <Globe size={30} />
                                            </div>

                                            <h3 className="mt-4 text-base font-semibold text-slate-800">
                                                No endpoints yet
                                            </h3>

                                            <p className="mt-2 text-sm text-slate-500">
                                                Start monitoring your first website or API by adding an endpoint.
                                            </p>

                                            <button
                                                type="button"
                                                onClick={() => setIsModalOpen(true)}
                                                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
                                            >
                                                <Plus size={16} />
                                                Add your first endpoint
                                            </button>
                                        </div>
                                    </td>
                                </tr>

                            ) : statsError && endpointDetails.length === 0 ? (

                                <tr>
                                    <td colSpan="7" className="px-5 py-12 text-center text-red-500">
                                        {statsError}
                                    </td>
                                </tr>

                            ) : searchQuery.trim() && filteredEndpoints.length === 0 ? (

                                <tr>
                                    <td colSpan="7" className="px-5 py-16 text-center">
                                        <div className="flex flex-col items-center">
                                            <Search size={28} className="mb-3 text-slate-400" />

                                            <h3 className="font-semibold text-slate-700">
                                                No matching endpoints found
                                            </h3>

                                            <p className="mt-2 text-sm text-slate-500">
                                                Try searching with another name or URL.
                                            </p>
                                        </div>
                                    </td>
                                </tr>

                            ) : (

                                filteredEndpoints.map((endpoint) => (

                                    <tr
                                        key={endpoint.id}
                                        className="transition-colors hover:bg-slate-50/80"
                                    >
                                        {/* Garde ici tout le contenu actuel de tes colonnes */}

                                        {/* Endpoint Name */}
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="rounded-lg bg-slate-100 p-2 text-slate-500">
                                                    <Globe size={17} />
                                                </div>

                                                <span className="font-semibold text-slate-800">
                                                    {endpoint.name}
                                                </span>
                                            </div>
                                        </td>

                                        {/* URL */}
                                        <td className="max-w-[260px] px-5 py-4">
                                            <a
                                                href={endpoint.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                title={endpoint.url}
                                                className="inline-flex max-w-full items-center gap-1.5 text-blue-600 transition hover:text-blue-800"
                                            >
                                                <span className="truncate">
                                                    {endpoint.url}
                                                </span>
                                                <ExternalLink size={13} className="shrink-0" />
                                            </a>
                                        </td>

                                        {/* Created At */}
                                        <td className="whitespace-nowrap px-5 py-4 text-slate-500">
                                            <span className="inline-flex items-center gap-2">
                                                <Clock3 size={14} className="text-slate-400" />
                                                {endpoint.createdAt
                                                    ? new Date(endpoint.createdAt).toLocaleDateString()
                                                    : '—'
                                                }
                                            </span>
                                        </td>

                                        {/* Status */}
                                        <td className="whitespace-nowrap px-5 py-4">
                                            {getStatusBadge(endpoint)}
                                        </td>

                                        {/* Uptime */}
                                        <td className="whitespace-nowrap px-5 py-4">
                                            <span className={`font-semibold ${
                                                endpoint.uptimePercentage >= 99
                                                    ? 'text-green-600'
                                                    : endpoint.uptimePercentage >= 90
                                                        ? 'text-amber-600'
                                                        : 'text-red-600'
                                            }`}>
                                                {endpoint.uptimePercentage.toFixed(2)}%
                                            </span>
                                        </td>

                                        {/* Response Time */}
                                        <td className="whitespace-nowrap px-5 py-4">
                                            {endpoint.latestResult &&
                                            endpoint.latestResult.responseTime >= 0 ? (
                                                <span className="font-medium text-slate-700">
                                                    {endpoint.latestResult.responseTime}
                                                    <span className="ml-1 text-xs font-normal text-slate-400">
                                                        ms
                                                    </span>
                                                </span>
                                            ) : (
                                                <span className="text-slate-400">
                                                    —
                                                </span>
                                            )}
                                        </td>

                                        {/* Actions */}
                                        <td className="px-5 py-4">
                                            <EndpointActions
                                                endpointId={endpoint.id}
                                                onUpdate={handleUpdate}
                                                onDelete={handleDelete}
                                            />
                                        </td>

                                    </tr>
                                ))
                            )}

                        </tbody>
                    </table>
                </div>

                {/* Table Footer */}
                {!endpointsLoading && endpoints.length > 0 && (
                    <div className="flex flex-col justify-between gap-2 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center">
                        <p className="text-xs text-slate-500">
                            Showing {filteredEndpoints.length} of {endpointDetails.length} monitored endpoint(s)
                        </p>

                        <p className="text-xs text-slate-400">
                            Automatic refresh every 60 seconds
                        </p>
                    </div>
                )}

            </div>

        </div>
    );
}

export default DashboardPage;
