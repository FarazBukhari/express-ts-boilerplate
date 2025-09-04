import { logger } from '../config/logger.js';

interface MetricData {
    name: string;
    value: number;
    tags?: Record<string, string>;
    timestamp?: Date;
}

class MetricsService {
    private static instance: MetricsService;
    private metrics: Map<string, MetricData[]> = new Map();

    private constructor() {}

    static getInstance(): MetricsService {
        if (!MetricsService.instance) {
            MetricsService.instance = new MetricsService();
        }
        return MetricsService.instance;
    }

    // Record a metric
    record(name: string, value: number, tags?: Record<string, string>) {
        const metric: MetricData = {
            name,
            value,
            tags,
            timestamp: new Date(),
        };

        if (!this.metrics.has(name)) {
            this.metrics.set(name, []);
        }

        const metricArray = this.metrics.get(name)!;
        metricArray.push(metric);

        // Keep only last 1000 entries per metric
        if (metricArray.length > 1000) {
            metricArray.shift();
        }

        logger.debug({ metric }, 'Metric recorded');
    }

    // Increment a counter
    increment(name: string, tags?: Record<string, string>) {
        this.record(name, 1, tags);
    }

    // Record timing
    timing(name: string, duration: number, tags?: Record<string, string>) {
        this.record(`${name}.duration`, duration, tags);
    }

    // Get metrics summary
    getSummary(name: string): {
        count: number;
        avg: number;
        min: number;
        max: number;
        recent: MetricData[];
    } | null {
        const metrics = this.metrics.get(name);
        if (!metrics || metrics.length === 0) {
            return null;
        }

        const values = metrics.map(m => m.value);
        const count = values.length;
        const sum = values.reduce((a, b) => a + b, 0);
        const avg = sum / count;
        const min = Math.min(...values);
        const max = Math.max(...values);
        const recent = metrics.slice(-10); // Last 10 entries

        return { count, avg, min, max, recent };
    }

    // Get all metric names
    getMetricNames(): string[] {
        return Array.from(this.metrics.keys());
    }

    // Clear metrics
    clear(name?: string) {
        if (name) {
            this.metrics.delete(name);
        } else {
            this.metrics.clear();
        }
    }

    // Export metrics for external monitoring systems
    export(): Record<string, any> {
        const exported: Record<string, any> = {};

        for (const [name, metrics] of this.metrics.entries()) {
            const summary = this.getSummary(name);
            if (summary) {
                exported[name] = summary;
            }
        }

        return exported;
    }
}

export const metricsService = MetricsService.getInstance();

// Helper functions for common metrics
export const recordRequestMetric = (method: string, path: string, statusCode: number, duration: number) => {
    metricsService.timing('http.request', duration, {
        method,
        path,
        status: statusCode.toString(),
    });

    metricsService.increment('http.requests.total', {
        method,
        path,
        status: statusCode.toString(),
    });
};

export const recordDatabaseMetric = (operation: string, duration: number, success: boolean) => {
    metricsService.timing('database.operation', duration, {
        operation,
        success: success.toString(),
    });

    metricsService.increment('database.operations.total', {
        operation,
        success: success.toString(),
    });
};

export const recordAuthMetric = (action: string, success: boolean) => {
    metricsService.increment('auth.attempts', {
        action,
        success: success.toString(),
    });
};
