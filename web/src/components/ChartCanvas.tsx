'use client';

import { useEffect, useRef } from 'react';
import Chart from 'chart.js/auto';

interface ChartCanvasProps {
  type: 'line' | 'bar';
  labels: string[];
  values: number[];
  datasetLabel: string;
  horizontal?: boolean;
  height?: number;
}

export function ChartCanvas({
  type,
  labels,
  values,
  datasetLabel,
  horizontal = false,
  height = 280,
}: ChartCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const chart = new Chart(canvas, {
      type,
      data: {
        labels,
        datasets: [
          {
            label: datasetLabel,
            data: values,
            borderColor: '#2563eb',
            backgroundColor: type === 'line' ? 'rgba(37, 99, 235, 0.12)' : '#3b82f6',
            borderWidth: type === 'line' ? 2.5 : 0,
            borderRadius: type === 'bar' ? 6 : 0,
            fill: type === 'line',
            tension: 0.3,
            pointRadius: type === 'line' ? 3.5 : 0,
            pointBackgroundColor: '#2563eb',
            maxBarThickness: 44,
          },
        ],
      },
      options: {
        indexAxis: horizontal ? 'y' : 'x',
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (ctx) => {
                const rawVal = horizontal ? ctx.parsed.x : ctx.parsed.y;
                return `${datasetLabel}: $${Number(rawVal || 0).toLocaleString('en-US', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}`;
              },
            },
          },
        },
        scales: {
          x: horizontal
            ? {
                beginAtZero: true,
                ticks: { callback: (v) => `$${Number(v).toLocaleString()}` },
                grid: { color: '#f1f5f9' },
              }
            : { grid: { display: false } },
          y: horizontal
            ? { grid: { display: false } }
            : {
                beginAtZero: true,
                ticks: { callback: (v) => `$${Number(v).toLocaleString()}` },
                grid: { color: '#f1f5f9' },
              },
        },
      },
    });

    return () => {
      chart.destroy();
    };
  }, [type, labels, values, datasetLabel, horizontal]);

  return (
    <div style={{ position: 'relative', height: `${height}px`, width: '100%' }}>
      <canvas ref={canvasRef} />
    </div>
  );
}
