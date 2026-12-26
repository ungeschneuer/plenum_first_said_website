import { forwardRef, useImperativeHandle, useRef, useMemo } from 'react';
import { useTheme } from '../hooks/useTheme';
import { Line, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  TimeScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import zoomPlugin from 'chartjs-plugin-zoom';
import 'chartjs-adapter-date-fns';
import { aggregateTimeline } from '../utils/timeline';
import { Alert, AlertDescription } from './ui/alert';
import { chartInk, seriesColor } from '../utils/chartColors';
import { seriesDataset, timeAxis, tooltipStyle, valueAxis, ZOOM } from '../utils/chartConfig';

ChartJS.register(
  CategoryScale,
  LinearScale,
  TimeScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  zoomPlugin
);

const Chart = forwardRef(({ timelineData, showPercentage, chartType = 'line', aggregation = 'protocol' }, ref) => {
  const chartRef = useRef(null);
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const ink = chartInk(isDark);
  // Hooks run before the early return, so their order stays the same when data arrives.
  const aggregatedData = useMemo(() => aggregateTimeline(timelineData ?? [], aggregation), [timelineData, aggregation]);

  useImperativeHandle(ref, () => ({
    resetZoom: () => chartRef.current?.resetZoom(),
  }));

  if (!timelineData || timelineData.length === 0) {
    return (
      <Alert>
        <AlertDescription>Keine Daten verfügbar</AlertDescription>
      </Alert>
    );
  }

  const values = aggregatedData.map((point) => ({ x: point.x, y: showPercentage ? point.percentage : point.count }));
  const data = {
    datasets: [seriesDataset(chartType, {
      label: showPercentage ? 'Anteil (%)' : 'Worthäufigkeit', data: values, color: seriesColor(0, isDark), isDark,
    })],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    locale: 'de-DE',
    onClick: (event, elements) => {
      const point = elements.length > 0 ? aggregatedData[elements[0].index] : null;
      if (point?.pdf_url) {
        window.open(point.pdf_url, '_blank', 'noopener,noreferrer');
      }
    },
    plugins: {
      legend: { display: false },
      title: { display: false },
      tooltip: {
        ...tooltipStyle(ink),
        callbacks: {
          title: (context) => aggregatedData[context[0].dataIndex].label,
          label: (context) => {
            const point = aggregatedData[context.dataIndex];
            const value = showPercentage
              ? `${point.percentage.toLocaleString('de-DE', { maximumFractionDigits: 4 })} %`
              : point.count.toLocaleString('de-DE');
            const lines = [value];
            if (aggregation === 'protocol') lines.push('Klick öffnet das Protokoll');
            return lines;
          }
        },
      },
      zoom: ZOOM,
    },
    scales: {
      y: valueAxis(showPercentage, ink),
      x: timeAxis(chartType, ink, aggregatedData.map((point) => point.x)),
    }
  };

  const ChartComponent = chartType === 'bar' ? Bar : Line;

  return (
    <div className="h-[400px] w-full">
      <ChartComponent key={chartType} ref={chartRef} data={data} options={options} />
    </div>
  );
});

Chart.displayName = 'Chart';

export default Chart;
