"use client";

import { useState, useCallback, useEffect } from "react";
import { format } from "date-fns";
import { Calendar as CalendarIcon, TrendingDown, TrendingUp } from "lucide-react";
import { ErrorBoundary } from "@/components/error-boundary";
import { Spinner } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import {
    RadioGroup,
    RadioGroupItem,
} from "@/components/ui/radio-group";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

type AnalysisState =
    | { type: "idle" }
    | { type: "loading" }
    | {
          type: "success";
          data: {
              count: number;
              total: number;
              percentage: number;
              dateRange: {
                  start: string;
                  end: string;
              };
              criteria: string;
              thresholdPct: number;
              direction: "BELOW" | "ABOVE";
              matchingDates?: { date: string; change: number }[];
          };
      }
    | { type: "error"; error: string };

export default function Home() {
    const [state, setState] = useState<AnalysisState>({ type: "idle" });
    const [startDate, setStartDate] = useState<Date>(
        new Date("2000-01-01")
    );
    const [endDate, setEndDate] = useState<Date>(new Date());
    const [thresholdPct, setThresholdPct] = useState("3.00");
    const [thresholdError, setThresholdError] = useState<string | null>(null);
    const [direction, setDirection] = useState<"BELOW" | "ABOVE">("BELOW");

    const validateThreshold = (value: string): string | null => {
        const num = parseFloat(value);
        if (value.trim() === "" || isNaN(num)) {
            return "Please enter a valid number";
        }
        if (num < 0) {
            return "Threshold must be a positive number";
        }
        if (num > 100) {
            return "Threshold cannot exceed 100%";
        }
        return null;
    };

    const handleSubmit = useCallback(async () => {
        const error = validateThreshold(thresholdPct);
        if (error) {
            setThresholdError(error);
            return;
        }
        setThresholdError(null);
        setState({ type: "loading" });

        try {
            const response = await fetch("/api/sp500-analysis", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    startDate: format(startDate, "yyyy-MM-dd"),
                    endDate: format(endDate, "yyyy-MM-dd"),
                    thresholdPct: parseFloat(thresholdPct),
                    direction,
                }),
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                setState({
                    type: "error",
                    error: result.error || "Analysis failed",
                });
                return;
            }

            setState({
                type: "success",
                data: result.data,
            });
        } catch (error) {
            setState({
                type: "error",
                error:
                    error instanceof Error
                        ? error.message
                        : "Failed to fetch analysis",
            });
        }
    }, [startDate, endDate, thresholdPct, direction]);

    // Run analysis once on initial page load
    useEffect(() => {
        handleSubmit();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 py-12 px-4">
            <div className="max-w-lg mx-auto space-y-6">
                <div className="text-left mb-8">
                    <h1 className="text-4xl font-bold text-slate-900 dark:text-slate-50 mb-2">
                        How Often Does the Market Move?
                    </h1>
                    <p className="text-slate-600 dark:text-slate-400">
                        See how often the S&P 500 has up or down days
                    </p>
                </div>

                <Card>
                    <CardContent className="space-y-6">
                        <div className="flex gap-4">
                            <div className="flex-1 space-y-2">
                                <Label>Start Date</Label>
                                <Popover>
                                    <PopoverTrigger asChild>
                                        <Button
                                            variant={"outline"}
                                            className={cn(
                                                "w-full justify-start text-left font-normal",
                                                !startDate && "text-muted-foreground"
                                            )}
                                            disabled={state.type === "loading"}
                                        >
                                            <CalendarIcon className="mr-2 h-4 w-4" />
                                            {startDate ? (
                                                format(startDate, "PP")
                                            ) : (
                                                <span>Pick a date</span>
                                            )}
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0">
                                        <Calendar
                                            mode="single"
                                            selected={startDate}
                                            onSelect={(date) =>
                                                date && setStartDate(date)
                                            }
                                            defaultMonth={startDate}
                                            initialFocus
                                            captionLayout="dropdown"
                                            startMonth={new Date(1950, 0)}
                                            endMonth={endDate}
                                        />
                                    </PopoverContent>
                                </Popover>
                            </div>

                            <div className="flex-1 space-y-2">
                                <Label>End Date</Label>
                                <Popover>
                                    <PopoverTrigger asChild>
                                        <Button
                                            variant={"outline"}
                                            className={cn(
                                                "w-full justify-start text-left font-normal",
                                                !endDate && "text-muted-foreground"
                                            )}
                                            disabled={state.type === "loading"}
                                        >
                                            <CalendarIcon className="mr-2 h-4 w-4" />
                                            {endDate ? (
                                                format(endDate, "PP")
                                            ) : (
                                                <span>Pick a date</span>
                                            )}
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0">
                                        <Calendar
                                            mode="single"
                                            selected={endDate}
                                            onSelect={(date) =>
                                                date && setEndDate(date)
                                            }
                                            defaultMonth={endDate}
                                            initialFocus
                                            captionLayout="dropdown"
                                            startMonth={startDate}
                                            endMonth={new Date()}
                                        />
                                    </PopoverContent>
                                </Popover>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <RadioGroup
                                value={direction}
                                onValueChange={(value) =>
                                    setDirection(value as "BELOW" | "ABOVE")
                                }
                                disabled={state.type === "loading"}
                                className="flex flex-col space-y-2"
                            >
                                <div className="flex items-center space-x-2">
                                    <RadioGroupItem
                                        value="ABOVE"
                                        id="direction-above"
                                    />
                                    <Label
                                        htmlFor="direction-above"
                                        className="cursor-pointer font-normal"
                                    >
                                        Above
                                    </Label>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <RadioGroupItem
                                        value="BELOW"
                                        id="direction-below"
                                    />
                                    <Label
                                        htmlFor="direction-below"
                                        className="cursor-pointer font-normal"
                                    >
                                        Below
                                    </Label>
                                </div>
                            </RadioGroup>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="threshold">
                                Percentage
                            </Label>
                            <Input
                                id="threshold"
                                type="number"
                                step="0.1"
                                min="0"
                                max="100"
                                value={thresholdPct}
                                onChange={(e) => {
                                    setThresholdPct(e.target.value);
                                    if (thresholdError) {
                                        setThresholdError(validateThreshold(e.target.value));
                                    }
                                }}
                                disabled={state.type === "loading"}
                                placeholder="3.00"
                                className={cn("w-32", thresholdError && "border-red-500 focus-visible:ring-red-500")}
                                aria-invalid={!!thresholdError}
                                aria-describedby={thresholdError ? "threshold-error" : undefined}
                            />
                            {thresholdError && (
                                <p id="threshold-error" className="text-sm text-red-600 dark:text-red-400">
                                    {thresholdError}
                                </p>
                            )}
                        </div>

                        <Button
                            onClick={handleSubmit}
                            disabled={state.type === "loading"}
                            size="lg"
                        >
                            {state.type === "loading" && <Spinner />}
                            {state.type === "loading"
                                ? "Searching..."
                                : "Search"}
                        </Button>
                    </CardContent>
                </Card>

                {state.type === "loading" && (
                    <Card>
                        <CardContent className="py-12">
                            <div className="flex items-center justify-center">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-900 dark:border-slate-50"></div>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {state.type === "error" && (
                    <Card className="border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950">
                        <CardHeader>
                            <CardTitle className="text-red-900 dark:text-red-100">
                                Error
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-red-700 dark:text-red-300">
                                {state.error}
                            </p>
                        </CardContent>
                    </Card>
                )}

                {state.type === "success" && state.data && (
                    <ErrorBoundary>
                        <Card className="py-4">
                            <CardContent>
                                <p className="text-xl text-slate-900 dark:text-slate-50 leading-relaxed">
                                    There were{" "}
                                    <span className="font-bold">
                                        {state.data.count.toLocaleString()}
                                    </span>{" "}
                                    days out of{" "}
                                    <span className="font-bold">
                                        {state.data.total.toLocaleString()}
                                    </span>{" "}
                                    trading days where the S&P 500{" "}
                                    <span className={cn(
                                        "ml-1 inline-flex items-baseline gap-1 font-bold",
                                        state.data.direction === "BELOW" 
                                            ? "text-red-600 dark:text-red-400" 
                                            : "text-green-600 dark:text-green-400"
                                    )}>
                                        {state.data.direction === "BELOW" ? (
                                            <>
                                                <TrendingDown className="h-5 w-5" />
                                                dropped more than {state.data.thresholdPct}%
                                            </>
                                        ) : (
                                            <>
                                                <TrendingUp className="h-5 w-5" />
                                                rose more than {state.data.thresholdPct}%
                                            </>
                                        )}
                                    </span>{" "}
                                    between{" "}
                                    <span className="font-medium">
                                        {format(startDate, "MMMM d, yyyy")}
                                    </span>{" "}
                                    and{" "}
                                    <span className="font-medium">
                                        {format(endDate, "MMMM d, yyyy")}
                                    </span>
                                    .
                                </p>
                                {state.data.matchingDates && state.data.matchingDates.length > 0 && (
                                    <Table className="mt-6">
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Date</TableHead>
                                                <TableHead className="text-right">Change</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {state.data.matchingDates.map(({ date, change }) => (
                                                <TableRow key={date}>
                                                    <TableCell>{format(new Date(date), "MMMM d, yyyy")}</TableCell>
                                                    <TableCell className={cn(
                                                        "text-right font-medium",
                                                        change < 0 ? "text-red-600 dark:text-red-400" : "text-green-600 dark:text-green-400"
                                                    )}>
                                                        {change >= 0 ? "+" : ""}{change.toFixed(2)}%
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                )}
                            </CardContent>
                        </Card>
                    </ErrorBoundary>
                )}
            </div>
        </div>
    );
}
