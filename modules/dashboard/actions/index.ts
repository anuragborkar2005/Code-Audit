"use server";

import {
    fetchUsersContributions,
    getGithubToken,
} from "@/modules/github/lib/github";
import { Octokit } from "octokit";

export const getContributionsStats = async () => {
    try {
        const token = await getGithubToken();
        const octokit = new Octokit({ auth: token });
        const { data: user } = await octokit.rest.users.getAuthenticated();

        //TODO FETCH CONNECTED REPO FROM DB
        const totalRepos = 30;

        const username = user.login;

        const calendar = await fetchUsersContributions(token, username);

        if (!calendar) {
            return null;
        }
        //eslint-disable-next-line
        const contributions = calendar.weeks.flatMap((week: any) =>
            //eslint-disable-next-line
            week.contributionDays.map((day: any) => ({
                date: day.date,
                count: day.contributionCount,
                level: Math.min(4, Math.floor(day.contributionCount / 3)),
            })),
        );

        return {
            contributions,
            totalContributions: calendar.totalContributions,
        };
    } catch (error) {
        console.error("Error fetching contribution stats:", error);
        return null;
    }
};

export const getDashboardStats = async () => {
    try {
        const token = await getGithubToken();
        const octokit = new Octokit({ auth: token });
        const { data: user } = await octokit.rest.users.getAuthenticated();

        //TODO FETCH CONNECTED REPO FROM DB
        const totalRepos = 30;
        const calendar = await fetchUsersContributions(token!, user.login);
        const totalCommits = calendar?.totalContributions || 0;

        //Count PRs from github or database
        const { data: prs } = await octokit.rest.search.issuesAndPullRequests({
            q: `author:${user.login} type:pr`,
            per_page: 1,
        });

        const totalPRs = prs.total_count;

        //TODO: COUNT AI REVIEW FROM DATABASE
        const totalReviews = 44;

        return {
            totalCommits,
            totalPRs,
            totalReviews,
            totalRepos,
        };
    } catch {
        return {
            totalCommits: 0,
            totalPRs: 0,
            totalReviews: 0,
            totalRepos: 0,
        };
    }
};

/**@abstract
 * Get Monthly Activity
 */

export const getMonthlyActivity = async () => {
    try {
        const token = await getGithubToken();
        const octokit = new Octokit({ auth: token });
        const { data: user } = await octokit.rest.users.getAuthenticated();

        const calendar = await fetchUsersContributions(token!, user.login);

        if (!calendar) {
            return [];
        }

        const monthlyData: {
            [key: string]: { commits: number; prs: number; reviews: number };
        } = {};

        const monthNames = [
            "Jan",
            "Feb",
            "Mar",
            "Apr",
            "May",
            "Jun",
            "Jul",
            "Aug",
            "Sep",
            "Oct",
            "Nov",
            "Dec",
        ];

        const now = new Date();

        for (let i = 5; i >= 0; i--) {
            const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const monthKey = monthNames[date.getMonth()];
            monthlyData[monthKey] = { commits: 0, prs: 0, reviews: 0 };
        }
        //eslint-disable-next-line
        calendar.weeks.forEach((week: any) => {
            //eslint-disable-next-line
            week.contributionDays.forEach((day: any) => {
                const date = new Date(day.date);
                const monthKey = monthNames[date.getMonth()];
                if (monthlyData[monthKey]) {
                    monthlyData[monthKey].commits += day.contributionCount;
                }
            });
        });

        const sixMonthsAgo = new Date();

        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

        //TODO: REVIEWS'S REAL DATA
        const generateSampleReviews = () => {
            const sampleReviews = [];
            const now = new Date();

            // Generate random reviews over the past 6 months
            for (let i = 0; i < 45; i++) {
                const randomDaysAgo = Math.floor(Math.random() * 180); // Random day in last 6 months
                const reviewDate = new Date(now);
                reviewDate.setDate(reviewDate.getDate() - randomDaysAgo);

                sampleReviews.push({
                    createdAt: reviewDate,
                });
            }

            return sampleReviews;
        };

        const reviews = generateSampleReviews();

        reviews.forEach((review) => {
            const monthKey = monthNames[review.createdAt.getMonth()];
            if (monthlyData[monthKey]) {
                monthlyData[monthKey].reviews += 1;
            }
        });

        const { data: prs } = await octokit.rest.search.issuesAndPullRequests({
            q: `author:${user.login} type:pr created:>${
                sixMonthsAgo.toISOString().split("T")[0]
            }`,
            per_page: 100,
        });
        //eslint-disable-next-line
        prs.items.forEach((pr: any) => {
            const date = new Date(pr.created_at);
            const monthKey = monthNames[date.getMonth()];
            if (monthlyData[monthKey]) {
                monthlyData[monthKey].prs += 1;
            }
        });

        return Object.keys(monthlyData).map((name) => ({
            name,
            ...monthlyData[name],
        }));
    } catch (error) {
        console.error("Error fetching monthly activity:", error);
        return [];
    }
};
