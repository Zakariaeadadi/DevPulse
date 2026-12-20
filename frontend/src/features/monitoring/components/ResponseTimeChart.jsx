import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from 'recharts';

function CustomTooltip({ active, payload, label }) {

    if (!active || !payload || !payload.length) {
        return null;
    }

    return (
        <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-lg">
            <p className="mb-1 text-xs text-slate-500">
                {label}
            </p>

            <p className="text-sm font-semibold text-indigo-600">
                Response Time: {payload[0].value} ms
            </p>
        </div>
    );
}

function ResponseTimeChart({ history }) {

    const chartData = history
        .filter((item) => item.success && item.responseTime >= 0)
        .slice()
        .reverse()
        .map((item) => ({
            time: new Date(item.checkedAt).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
            }),
            responseTime: item.responseTime,
        }));

    return (
        <div>

            {chartData.length === 0 ? (
                <div className="flex h-72 flex-col items-center justify-center gap-2">
                    <p className="text-sm font-medium text-slate-600">
                        No response time data available
                    </p>

                    <p className="text-xs text-slate-400">
                        Successful monitoring checks will appear here.
                    </p>
                </div>
            ) : (
                <div className="h-72">

                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart
                            data={chartData}
                            margin={{ top: 10, right: 15, left: 5, bottom: 5 }}
                        >

                            <CartesianGrid
                                strokeDasharray="3 3"
                                stroke="#e2e8f0"
                                vertical={false}
                            />

                            <XAxis
                                dataKey="time"
                                tick={{ fontSize: 12, fill: '#64748b' }}
                                axisLine={false}
                                tickLine={false}
                                minTickGap={25}
                            />

                            <YAxis
                                tick={{ fontSize: 12, fill: '#64748b' }}
                                axisLine={false}
                                tickLine={false}
                                tickFormatter={(value) => `${value} ms`}
                                width={65}
                            />

                            <Tooltip
                                content={<CustomTooltip />}
                                cursor={{ stroke: '#cbd5e1', strokeDasharray: '4 4' }}
                            />

                            <Line
                                type="monotone"
                                dataKey="responseTime"
                                stroke="#6366f1"
                                strokeWidth={3}
                                dot={false}
                                activeDot={{
                                    r: 6,
                                    fill: '#6366f1',
                                    stroke: '#ffffff',
                                    strokeWidth: 2
                                }}
                            />

                        </LineChart>
                    </ResponsiveContainer>

                </div>
            )}

        </div>
    );
}

export default ResponseTimeChart;
