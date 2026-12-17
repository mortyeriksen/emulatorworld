import Fetch from "@11ty/eleventy-fetch";

// Stars, last push and latest release for GitHub-hosted projects, cached for a day in .cache/.
// Set GITHUB_TOKEN to avoid the 60 requests/hour anonymous limit, or SKIP_GITHUB=1 to build offline.
const headers = { "User-Agent": "emulatorworld.org" };
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

const api = (path) => Fetch(`https://api.github.com/${path}`, { duration: "1d", type: "json", fetchOptions: { headers } });

export async function githubStats(repository) {
  const match = repository?.match(/^https:\/\/github\.com\/([^/]+\/[^/#?]+)/);
  if (!match || process.env.SKIP_GITHUB) return null;
  const repo = match[1].replace(/\.git$/, "");
  let stats;
  try {
    const data = await api(`repos/${repo}`);
    stats = { repo, stars: data.stargazers_count, pushedAt: data.pushed_at, archived: data.archived };
  } catch (error) {
    console.warn(`[github] stats unavailable for ${repo}: ${error.message}`);
    return null;
  }
  try {
    const release = await api(`repos/${repo}/releases/latest`);
    // Some repositories use the releases feed for nightly builds or bootloaders.
    if (/^uboot-|nightly/i.test(release.tag_name) || /nightly/i.test(release.name ?? "")) return stats;
    stats.latestRelease = { version: release.tag_name.replace(/^v(?=\d)/, ""), date: release.published_at.slice(0, 10), url: release.html_url };
  } catch {
    // No published releases (404) is common; keep whatever the data file says.
  }
  return stats;
}

// Adds GitHub stats to each entry and keeps the newest known release, including during cache fallback.
export async function withGithub(entries) {
  await Promise.all(
    entries.map(async (entry) => {
      entry.github = await githubStats(entry.repository);
      const release = entry.github?.latestRelease;
      if (release && (!entry.latestRelease || release.date > entry.latestRelease.date)) entry.latestRelease = release;
    }),
  );
  return entries;
}
