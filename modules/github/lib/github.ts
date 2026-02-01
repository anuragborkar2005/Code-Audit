import { auth, clerkClient } from "@clerk/nextjs/server";
import { Octokit } from "octokit";

/**@abstract
 * Getting the github access token
 */
export const getGithubToken = async () => {
    const { userId } = await auth();

    if (!userId) {
        throw new Error("Unauthorized");
    }

    const client = await clerkClient();

    const response = await client.users.getUserOauthAccessToken(
        userId,
        "github",
    );

    if (response.data.length === 0 || !response.data[0].token) {
        throw new Error(
            "No GitHub OAuth token found. Ensure GitHub is connected.",
        );
    }

    return response.data[0].token;
};

/**@abstract
 * Fetch user contributions from github
 */
export const fetchUsersContributions = async (
    token: string,
    username: string,
) => {
    const octokit = new Octokit({ auth: token });
    //eslint-disable-next-line
    const query: any = `query($username: String!) {
      user(login: $username) {
        contributionsCollection {
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays {
                date
                contributionCount
                color
              }
            }
          }
        }
      }
    }`;

    try {
        //eslint-disable-next-line
        const response: any = await octokit.graphql(query, {
            username,
        });
        return response.user.contributionsCollection.contributionCalendar;
    } catch (error) {
        console.error("Error in fetching contributions: ", error);
        return null;
    }
};
