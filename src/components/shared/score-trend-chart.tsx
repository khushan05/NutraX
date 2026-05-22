"use client"

import { Line } from "react-chartjs-2"
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Filler,
  Legend,
  ScriptableContext,
} from "chart.js"

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Filler,
  Legend
)

interface ScoreTrendChartProps {
  data: { date: string; score: number }[]
}

export function ScoreTrendChart({ data }: ScoreTrendChartProps) {
  // 1. Grouping logic
  const isSingleDay = data.every((d, _, arr) => 
    new Date(d.date).toDateString() === new Date(arr[0].date).toDateString()
  )

  const processedData = isSingleDay 
    ? [...data].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    : Object.values(data.reduce((acc, d) => {
        const dateKey = new Date(d.date).toDateString()
        if (!acc[dateKey] || new Date(d.date) > new Date(acc[dateKey].date)) {
            acc[dateKey] = d
        }
        return acc
      }, {} as Record<string, typeof data[0]>)).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())

  const maxScore = Math.max(...processedData.map(d => d.score))

  // 2. Dynamic Label Logic
  const labels = processedData.map(d => {
    const date = new Date(d.date)
    return isSingleDay 
      ? date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
      : date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  })

  const chartData = {
    labels,
    datasets: [
      {
        fill: true,
        label: "Stack Score",
        data: processedData.map(d => d.score),
        borderColor: "#7B61FF",
        backgroundColor: (context: ScriptableContext<"line">) => {
          const ctx = context.chart.ctx
          const gradient = ctx.createLinearGradient(0, 0, 0, 200)
          gradient.addColorStop(0, "rgba(123, 97, 255, 0.2)")
          gradient.addColorStop(1, "rgba(123, 97, 255, 0.0)")
          return gradient
        },
        tension: 0.3,
        pointBackgroundColor: processedData.map(d => 
            d.score < 60 ? '#EF4444' : 
            d.score < 70 ? '#F59E0B' : 
            d.score < 90 ? '#7B61FF' : '#22C55E'
        ),
        pointBorderColor: "#fff",
        pointBorderWidth: 2,
        pointRadius: (ctx: ScriptableContext<"line">) => ctx.raw === maxScore ? 5 : 3,
        pointHoverRadius: 6,
      },
    ],
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    layout: { padding: { bottom: 5 } },
    interaction: {
      mode: 'nearest' as const,
      axis: 'x' as const,
      intersect: false,
    },
    plugins: {
      legend: { display: false },
      tooltip: {
        enabled: true,
        mode: 'index' as const,
        intersect: false,
        backgroundColor: "#1C1F26",
        titleFont: { family: "sans-serif", size: 10 },
        bodyFont: { family: "sans-serif", size: 12, weight: 'bold' as const },
        padding: 8,
        cornerRadius: 8,
        displayColors: false,
        position: 'nearest' as const,
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { 
            font: { family: "sans-serif", size: 9 }, 
            color: "#9CA3AF",
            maxRotation: 0,
            autoSkip: true,
            maxTicksLimit: isSingleDay ? 4 : (processedData.length > 15 ? 4 : 7) 
        },
      },
      y: {
        min: 0,
        max: 100,
        grid: { color: "rgba(0, 0, 0, 0.05)", drawBorder: false },
        ticks: { stepSize: 20, font: { family: "sans-serif", size: 9 }, color: "#9CA3AF" },
      },
    },
    elements: {
        point: {
            radius: 3,
            hitRadius: 20,
            hoverRadius: 6,
        }
    }
  }

  return (
    <div className="h-full w-full relative">
      <Line data={chartData} options={options} />
    </div>
  )
}
