import { useEffect, useState } from 'react';

export interface GitHubRepo {
  id: number;
  name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  updated_at: string;
  fork: boolean;
}

export interface GitHubProfile {
  login: string;
  avatar_url: string;
  html_url: string;
  bio: string | null;
  public_repos: number;
  followers: number;
  following: number;
}

interface GitHubState {
  profile: GitHubProfile | null;
  repos: GitHubRepo[];
  status: 'idle' | 'loading' | 'live' | 'unavailable';
}

const KNOWN_REPOS_FALLBACK: {
  name: string;
  url: string;
  description: string;
  language: string;
  homepage?: string;
}[] = [
  {
    name: 'OMNILANG-AI',
    url: 'https://github.com/DileepDeo-art/OMNILANG-AI',
    description:
      'Multilingual AI translation platform combining text translation, voice transcription, OCR, and document workflows.',
    language: 'Python / React',
    homepage: 'https://omnilang-ai.vercel.app',
  },
  {
    name: 'AI-Virtual-Mouse',
    url: 'https://github.com/DileepDeo-art/AI-Virtual-Mouse',
    description:
      'Touchless cursor control using real-time hand landmark tracking with OpenCV and MediaPipe.',
    language: 'Python',
  },
  {
    name: 'AirBoard',
    url: 'https://github.com/DileepDeo-art/AirBoard',
    description:
      'Virtual air-writing and drawing experiment built on gesture-based hand tracking.',
    language: 'Python',
  },
];

export { KNOWN_REPOS_FALLBACK };

export function useGitHubData(username: string): GitHubState {
  const [state, setState] = useState<GitHubState>({
    profile: null,
    repos: [],
    status: 'loading',
  });

  useEffect(() => {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 6500);

    async function load() {
      try {
        const [profileRes, reposRes] = await Promise.all([
          fetch(`https://api.github.com/users/${username}`, {
            signal: controller.signal,
            headers: { Accept: 'application/vnd.github+json' },
          }),
          fetch(`https://api.github.com/users/${username}/repos?sort=updated&per_page=8`, {
            signal: controller.signal,
            headers: { Accept: 'application/vnd.github+json' },
          }),
        ]);

        if (!profileRes.ok || !reposRes.ok) {
          throw new Error('GitHub API unavailable');
        }

        const profile = (await profileRes.json()) as GitHubProfile;
        const repos = (await reposRes.json()) as GitHubRepo[];

        setState({
          profile,
          repos: Array.isArray(repos) ? repos.filter((r) => !r.fork) : [],
          status: 'live',
        });
      } catch {
        setState({
          profile: null,
          repos: [],
          status: 'unavailable',
        });
      } finally {
        window.clearTimeout(timeoutId);
      }
    }

    void load();

    return () => {
      controller.abort();
      window.clearTimeout(timeoutId);
    };
  }, [username]);

  return state;
}
