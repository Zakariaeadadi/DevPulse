
import {
    Activity,
    CheckCircle2,
    XCircle,
    BarChart3
} from 'lucide-react';

function StatsCards({ stats }) {

    if (!stats) return null;

    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">

            <div className="rounded-xl border border-slate-200 bg-white p-5 transition-all duration-200 hover:-translate-y-1 hover:border-blue-300 hover:shadow-lg">
                <div className="flex items-center gap-2">
                    <Activity size={18} className="text-green-600" />
                    <p className="text-sm text-slate-500">Uptime</p>
                </div>

                <h2 className="mt-2 text-2xl font-bold text-green-600">
                    {stats.uptimePercentage.toFixed(2)}%
                </h2>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 transition-all duration-200 hover:-translate-y-1 hover:border-blue-300 hover:shadow-lg">
                <div className="flex items-center gap-2">
                    <BarChart3 size={18} className="text-blue-600" />
                    <p className="text-sm text-slate-500">Total Checks</p>
                </div>

                <h2 className="mt-2 text-2xl font-bold text-slate-800">
                    {stats.totalChecks}
                </h2>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 transition-all duration-200 hover:-translate-y-1 hover:border-blue-300 hover:shadow-lg">
                <div className="flex items-center gap-2">
                    <CheckCircle2 size={18} className="text-green-600" />
                    <p className="text-sm text-slate-500">Successful Checks</p>
                </div>

                <h2 className="mt-2 text-2xl font-bold text-green-600">
                    {stats.successfulChecks}
                </h2>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 transition-all duration-200 hover:-translate-y-1 hover:border-blue-300 hover:shadow-lg">
                <div className="flex items-center gap-2">
                    <XCircle size={18} className="text-red-600" />
                    <p className="text-sm text-slate-500">Failed Checks</p>
                </div>

                <h2 className="mt-2 text-2xl font-bold text-red-600">
                    {stats.failedChecks}
                </h2>
            </div>

        </div>
    );
}

export default StatsCards;
