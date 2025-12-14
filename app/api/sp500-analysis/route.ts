import { NextRequest, NextResponse } from "next/server";

type AnalysisRequest = {
    startDate: string;
    endDate: string;
    thresholdPct: number;
    direction: "BELOW" | "ABOVE";
};

export async function POST(request: NextRequest) {
    try {
        const body: AnalysisRequest = await request.json();
        const { startDate, endDate, thresholdPct, direction } = body;

        if (!startDate || !endDate || thresholdPct === undefined || !direction) {
            return NextResponse.json(
                { error: "Missing required parameters" },
                { status: 400 }
            );
        }

        // Using Yahoo Finance API v8 (free, no auth required)
        const symbol = "^GSPC"; // S&P 500

        // Fetch historical data from Yahoo Finance
        const url = `https://query1.finance.yahoo.com/v8/finance/chart/${symbol}?period1=${Math.floor(new Date(startDate).getTime() / 1000)}&period2=${Math.floor(new Date(endDate).getTime() / 1000 + 86400)}&interval=1d&events=history`;

        const response = await fetch(url);
        if (!response.ok) {
            throw new Error("Failed to fetch data from Yahoo Finance");
        }

        const yahooData = await response.json();

        if (
            !yahooData.chart?.result?.[0]?.indicators?.quote?.[0]?.close
        ) {
            throw new Error("Invalid data format from Yahoo Finance");
        }

        const closes = yahooData.chart.result[0].indicators.quote[0].close;
        const timestamps = yahooData.chart.result[0].timestamp;

        // Calculate daily percentage changes
        const dailyChanges: number[] = [];
        const validDates: string[] = [];

        for (let i = 1; i < closes.length; i++) {
            if (
                closes[i] !== null &&
                closes[i - 1] !== null &&
                closes[i - 1] !== 0
            ) {
                const change =
                    ((closes[i] - closes[i - 1]) / closes[i - 1]) * 100;
                dailyChanges.push(change);
                validDates.push(
                    new Date(timestamps[i] * 1000)
                        .toISOString()
                        .split("T")[0]
                );
            }
        }

        // Filter based on direction and threshold
        // For "BELOW", we want days that fell more than the threshold (e.g., -3% or worse)
        // For "ABOVE", we want days that rose more than the threshold (e.g., +3% or better)
        const matchingDates: { date: string; change: number }[] = [];
        for (let i = 0; i < dailyChanges.length; i++) {
            const change = dailyChanges[i];
            const meetsThreshold =
                direction === "BELOW"
                    ? change < -thresholdPct
                    : change > thresholdPct;
            if (meetsThreshold) {
                matchingDates.push({ date: validDates[i], change });
            }
        }

        const count = matchingDates.length;
        const total = dailyChanges.length;
        const percentage = total > 0 ? (count / total) * 100 : 0;

        return NextResponse.json({
            success: true,
            data: {
                count,
                total,
                percentage,
                dateRange: {
                    start: validDates[0] || startDate,
                    end: validDates[validDates.length - 1] || endDate,
                },
                criteria: `Daily change was ${direction} ${thresholdPct.toFixed(
                    2
                )}%`,
                thresholdPct,
                direction,
                matchingDates: count <= 11 ? matchingDates : undefined,
            },
        });
    } catch (error) {
        return NextResponse.json(
            {
                error:
                    error instanceof Error
                        ? error.message
                        : "An unknown error occurred",
            },
            { status: 500 }
        );
    }
}

