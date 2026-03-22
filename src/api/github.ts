import { graphql } from '@octokit/graphql';

const octokit = graphql.defaults({
    headers: {
        authorization: `token ${import.meta.env.VITE_GITHUB_TOKEN}`
    }
});

export type Contributions = {
    user: {
        contributionsCollection: {
            contributionCalendar: {
                weeks: {
                    contributionDays: {
                        date: string;
                        contributionCount: number;
                    }[];
                }[];
            };
        }
    }
}

export async function fetchContributions(username: string): Promise<Contributions> {
    return await octokit<Contributions>(
        `query($username: String!) {
            user(login: $username) {
                contributionsCollection {
                    contributionCalendar {
                        weeks {
                            contributionDays {
                                date
                                contributionCount
                            }
                        }
                    }
                }
            }
        }`,
        { username }
    );
}
