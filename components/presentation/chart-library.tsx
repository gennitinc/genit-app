"use client";

import { LocalizedText } from "@/components/localized-text";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { HugeiconsIcon } from "@hugeicons/react";
import { ChartColumnIcon, PieChartIcon, ChartLineData01Icon, ChartIncreaseIcon, Cancel01Icon, Settings01Icon, Download01Icon } from "@hugeicons/core-free-icons";
import { useMemo, useState } from "react";
import { useLanguage } from "@/context/LanguageContext";

interface ChartData {
  labels: string[];
  datasets: Array<{
    label: string;
    data: number[];
    backgroundColor?: string | string[];
    borderColor?: string | string[];
  }>;
}

interface ChartLibraryProps {
  onInsertChart: (chartType: string, chartData: ChartData, config: any) => void;
  onClose?: () => void;
  showHeader?: boolean;
}

type ChartType = "bar" | "pie" | "line" | "doughnut" | "area";

const CHART_COLORS = [
  "#3b82f6", // blue
  "#ef4444", // red
  "#10b981", // green
  "#f59e0b", // amber
  "#8b5cf6", // purple
  "#ec4899", // pink
  "#06b6d4", // cyan
  "#f97316", // orange
];

export function ChartLibrary({
  onInsertChart,
  onClose,
  showHeader = true,
}: ChartLibraryProps) {
  const { t: tUI } = useLanguage();
  const [chartType, setChartType] = useState<ChartType>("bar");
  const [chartTitle, setChartTitle] = useState("");
  const [labels, setLabels] = useState("Q1, Q2, Q3, Q4");
  const [data, setData] = useState("100, 200, 150, 300");
  const [dataLabel, setDataLabel] = useState("Sales");

  const parsedLabels = useMemo(() => {
    return labels
      .split(",")
      .map((l) => l.trim())
      .filter(Boolean);
  }, [labels]);

  const parsedData = useMemo(() => {
    return data
      .split(",")
      .map((d) => parseFloat(d.trim()))
      .filter((n) => !isNaN(n));
  }, [data]);

  const chartData: ChartData = useMemo(() => {
    const dataset: ChartData["datasets"][0] = {
      label: dataLabel || "Data",
      data: parsedData,
    };

    if (chartType === "pie" || chartType === "doughnut") {
      dataset.backgroundColor = CHART_COLORS.slice(0, parsedLabels.length);
    } else {
      dataset.backgroundColor = CHART_COLORS[0];
      dataset.borderColor = CHART_COLORS[0];
    }

    return {
      labels: parsedLabels,
      datasets: [dataset],
    };
  }, [parsedLabels, parsedData, dataLabel, chartType]);

  const handleInsert = () => {
    if (parsedLabels.length === 0 || parsedData.length === 0) {
      return;
    }

    onInsertChart(chartType, chartData, {
      title: chartTitle,
      type: chartType,
    });
  };

  const chartIcons = {
    bar: ChartColumnIcon,
    pie: PieChartIcon,
    line: ChartLineData01Icon,
    doughnut: PieChartIcon,
    area: ChartIncreaseIcon,
  };

  return (
    <div className='flex h-full max-h-[600px] flex-col'>
      {/* Header */}
      {showHeader && (
        <div className='flex-shrink-0 p-4 pb-0'>
          <div className='mb-4 flex items-center justify-between'>
            <div className='flex items-center gap-3'>
              <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-purple-500/10 dark:bg-purple-500/10'>
                <HugeiconsIcon icon={ChartColumnIcon} className='h-5 w-5 text-purple-500 dark:text-purple-400' />
              </div>
              <div>
                <h3 className='text-foreground text-sm font-semibold'>
                  <LocalizedText text={"Chart Library"} />
                </h3>
                <p className='text-muted-foreground text-xs'>
                  <LocalizedText text={"Create data visualizations"} />
                </p>
              </div>
            </div>
            {onClose && (
              <Button
                variant='ghost'
                size='sm'
                onClick={onClose}
                className='hover:bg-muted text-muted-foreground hover:text-foreground h-6 w-6 p-0'
              >
                <HugeiconsIcon icon={Cancel01Icon} className='h-3 w-3' />
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Chart Configuration */}
      <div className='flex-1 overflow-hidden px-4'>
        <ScrollArea className='h-full'>
          <div className='space-y-4 pb-4'>
            {/* Chart Type Selection */}
            <div className='space-y-2'>
              <Label className='text-xs font-medium'>
                <LocalizedText text={"Chart Type"} />
              </Label>
              <div className='grid grid-cols-3 gap-2'>
                {(
                  ["bar", "pie", "line", "doughnut", "area"] as ChartType[]
                ).map((type) => {
                  const Icon = chartIcons[type];
                  return (
                    <button
                      key={type}
                      onClick={() => setChartType(type)}
                      className={cn(
                        "flex flex-col items-center gap-2 rounded-lg border-2 p-3 transition-all",
                        chartType === type
                          ? "border-purple-500 bg-purple-500/10"
                          : "border-border hover:border-purple-500/50"
                      )}
                    >
                      <HugeiconsIcon icon={Icon} className='h-5 w-5' />
                      <span className='text-xs capitalize'>{type}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Chart Title */}
            <div className='space-y-2'>
              <Label htmlFor='chart-title' className='text-xs font-medium'>
                <LocalizedText text={"Chart Title (Optional)"} />
              </Label>
              <Input
                id='chart-title'
                value={chartTitle}
                onChange={(e) => setChartTitle(e.target.value)}
                placeholder={tUI("e.g., Sales Overview")}
                className='h-9 text-sm'
              />
            </div>

            {/* Labels */}
            <div className='space-y-2'>
              <Label htmlFor='chart-labels' className='text-xs font-medium'>
                <LocalizedText text={"Labels (comma-separated)"} />
              </Label>
              <Input
                id='chart-labels'
                value={labels}
                onChange={(e) => setLabels(e.target.value)}
                placeholder='Q1, Q2, Q3, Q4'
                className='h-9 text-sm'
              />
              <p className='text-muted-foreground text-[10px]'>
                {parsedLabels.length}{" "}
                <LocalizedText text={"label(s) detected"} />
              </p>
            </div>

            {/* Data */}
            <div className='space-y-2'>
              <Label htmlFor='chart-data' className='text-xs font-medium'>
                <LocalizedText text={"Data Values (comma-separated)"} />
              </Label>
              <Input
                id='chart-data'
                value={data}
                onChange={(e) => setData(e.target.value)}
                placeholder='100, 200, 150, 300'
                className='h-9 text-sm'
              />
              <p className='text-muted-foreground text-[10px]'>
                {parsedData.length} <LocalizedText text={"value(s) detected"} />
              </p>
            </div>

            {/* Data Label */}
            <div className='space-y-2'>
              <Label htmlFor='data-label' className='text-xs font-medium'>
                <LocalizedText text={"Data Series Label"} />
              </Label>
              <Input
                id='data-label'
                value={dataLabel}
                onChange={(e) => setDataLabel(e.target.value)}
                placeholder={tUI("Sales, Revenue, etc.")}
                className='h-9 text-sm'
              />
            </div>

            {/* Preview Info */}
            {parsedLabels.length > 0 && parsedData.length > 0 && (
              <div className='bg-muted/50 border-border rounded-lg border p-3'>
                <div className='mb-2 flex items-center gap-2'>
                  <HugeiconsIcon icon={Settings01Icon} className='text-muted-foreground h-4 w-4' />
                  <span className='text-xs font-medium'>
                    <LocalizedText text={"Preview"} />
                  </span>
                </div>
                <div className='text-muted-foreground space-y-1 text-xs'>
                  <p>
                    <LocalizedText text={"Type:"} />{" "}
                    <span className='font-mono capitalize'>{chartType}</span>
                  </p>
                  <p>
                    <LocalizedText text={"Data Points:"} />{" "}
                    {Math.min(parsedLabels.length, parsedData.length)}
                  </p>
                  {chartTitle && (
                    <p>
                      <LocalizedText text={"Title:"} />
                      {chartTitle}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </ScrollArea>
      </div>

      {/* Insert Button */}
      <div className='border-border flex-shrink-0 border-t p-4 pt-0'>
        <Button
          onClick={handleInsert}
          className='w-full'
          size='sm'
          disabled={
            parsedLabels.length === 0 ||
            parsedData.length === 0 ||
            parsedLabels.length !== parsedData.length
          }
        >
          <HugeiconsIcon icon={Download01Icon} className='mr-2 h-4 w-4' />
          <LocalizedText text={"Insert Chart"} />
        </Button>
        {parsedLabels.length !== parsedData.length && (
          <p className='text-destructive mt-2 text-center text-xs'>
            <LocalizedText
              text={"Number of labels must match number of data values"}
            />
          </p>
        )}
      </div>
    </div>
  );
}
