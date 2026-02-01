"use client";

import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    ChartConfig,
    ChartContainer,
    ChartLegend,
    ChartTooltip,
    ChartTooltipContent,
} from "@/components/ui/chart";
import { Spinner } from "@/components/ui/spinner";
import {
    getDashboardStats,
    getMonthlyActivity,
} from "@/modules/dashboard/actions";
import { ContributionGraph } from "@/modules/dashboard/components/contribution-graph";
import { useQuery } from "@tanstack/react-query";
import {
    GitBranch,
    GitCommit,
    GitPullRequest,
    MessageSquare,
} from "lucide-react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

export default function DashboardPage() {
    const { data: stats, isLoading } = useQuery({
        queryKey: ["dashboard-stats"],
        queryFn: async () => await getDashboardStats(),
        refetchOnWindowFocus: false,
    });

    const { data: monthlyActivity, isLoading: isLoadingActivity } = useQuery({
        queryKey: ["monthly-activity"],
        queryFn: async () => await getMonthlyActivity(),
        refetchOnWindowFocus: false,
    });

    const chartConfig = {
        desktop: {
            label: "Desktop",
            color: "#2563eb",
        },
        mobile: {
            label: "Mobile",
            color: "#60a5fa",
        },
    } satisfies ChartConfig;

    return (
        <div className="w-full space-y-8">
            {/* Page Header */}
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
                <p className="text-muted-foreground">
                    Overview of your coding activity and AI reviews
                </p>
            </div>

            {/* Stats Grid */}
            <div className="grid gap-4 md:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">
                            Total Repositories
                        </CardTitle>
                        <GitBranch className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {isLoading ? "..." : stats?.totalRepos || 0}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Connected repositories
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">
                            Total Commits
                        </CardTitle>
                        <GitCommit className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {isLoading
                                ? "..."
                                : (stats?.totalCommits || 0).toLocaleString()}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            In the last year
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">
                            Pull Requests
                        </CardTitle>
                        <GitPullRequest className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {isLoading ? "..." : stats?.totalPRs || 0}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            All time
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">
                            AI Reviews
                        </CardTitle>
                        <MessageSquare className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {isLoading ? "..." : stats?.totalReviews || 0}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Generated reviews
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Contribution Graph */}
            <Card>
                <CardHeader>
                    <CardTitle>Contribution Activity</CardTitle>
                    <CardDescription>
                        Visualizing your coding frequency over the last year
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <ContributionGraph />
                </CardContent>
            </Card>

            <div className="grid gap-4 md:grid-cols-2">
                <Card className="col-span-2">
                    <CardHeader>
                        <CardTitle>Activity Overview</CardTitle>
                        <CardDescription>
                            Monthly breakdown of commits, PRs, and reviews (last
                            6 months)
                        </CardDescription>
                    </CardHeader>

                    <CardContent>
                        {isLoadingActivity ? (
                            <div className="h-80 w-full flex items-center justify-center">
                                <Spinner />
                            </div>
                        ) : (
                            <div className="w-full">
                                <ChartContainer
                                    config={chartConfig}
                                    className="h-80 w-full"
                                >
                                    <BarChart data={monthlyActivity || []}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="name" />
                                        <YAxis />
                                        <ChartTooltip
                                            content={<ChartTooltipContent />}
                                        />
                                        <ChartLegend />
                                        <Bar
                                            dataKey="commits"
                                            name="Commits"
                                            fill="#3b83f6"
                                            radius={[4, 4, 0, 0]}
                                        />
                                        <Bar
                                            dataKey="prs"
                                            name="Pull Requests"
                                            fill="#8b5cf6"
                                            radius={[4, 4, 0, 0]}
                                        />
                                        <Bar
                                            dataKey="reviews"
                                            name="AI Reviews"
                                            fill="#10b981"
                                            radius={[4, 4, 0, 0]}
                                        />
                                    </BarChart>
                                </ChartContainer>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
