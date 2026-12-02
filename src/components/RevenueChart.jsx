
import {
  BarChart,
  Bar,
  XAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

const revenueData = [
  { day: "13", revenue: 55 },
  { day: "14", revenue: 50 },
  { day: "15", revenue: 59 },
  { day: "16", revenue: 66 },
  { day: "17", revenue: 82 },
  { day: "18", revenue: 90 },
  { day: "19", revenue: 70 },
  { day: "20", revenue: 60 },
  { day: "21", revenue: 56 },
  { day: "22", revenue: 64 },
  { day: "23", revenue: 74 },
  { day: "24", revenue: 95 },
  { day: "25", revenue: 96 },
  { day: "26", revenue: 76 },
];

function RevenueChart() {
  return (
    <div className="w-full rounded-xl border border-gray-200 bg-white p-4 shadow-sm">

   
      <div className="mb-3 flex items-center justify-between gap-2">

        <h2 className="text-sm font-semibold text-slate-800">
          Revenue
        </h2>

        <p className="text-[10px] text-gray-500 sm:text-xs">
          Last 14 days, in thousands of rupees
        </p>

      </div>

      <div className="h-[130px] w-full">

        <ResponsiveContainer width="100%" height="100%">

          <BarChart
            data={revenueData}
            margin={{
              top: 4,
              right: 2,
              left: 2,
              bottom: 0,
            }}
            barCategoryGap="20%"
          >

            <XAxis
              dataKey="day"
              axisLine={false}
              tickLine={false}
              tick={{
                fill: "#64748b",
                fontSize: 9,
              }}
              tickMargin={5}
            />

            <Tooltip
              cursor={false}
              formatter={(value) => [
                `₹${Number(value).toLocaleString("en-IN")}k`,
                "Revenue",
              ]}
              contentStyle={{
                borderRadius: "8px",
                border: "1px solid #e5e7eb",
                fontSize: "12px",
              }}
            />

            <Bar
              dataKey="revenue"
              radius={[5, 5, 0, 0]}
              barSize={25}
            >

              {revenueData.map((entry, index) => (
                <Cell
                  key={`bar-${index}`}
                  fill={index >= 11 ? "#F28C28" : "#19366F"}
                />
              ))}

            </Bar>

          </BarChart>

        </ResponsiveContainer>

      </div>

    </div>
  );
}

export default RevenueChart;
