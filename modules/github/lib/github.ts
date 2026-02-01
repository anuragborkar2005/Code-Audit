import { auth } from "@clerk/nextjs/server";
import { Octokit } from "octokit";

/**@abstract
 * Getting the github access token
 */
export const getGithubToken = async () => {
    const { sessionId, getToken } = await auth();

    if (!sessionId) {
        throw new Error("Unauthorized");
    }

    const token = await getToken();

    return token;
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
    const query: any = `query($username:String!){
                    user(login:$username){
                        contributionCollection{
                            contributionCalendar{
                                totalContributions{
                                weeks{
                                contributionDays{
                                    contributionCount
                                    data
                                    color
                                }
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
        return response.user.contributionCollection.ContributionCalendar;
    } catch {
        return null;
    }
};
