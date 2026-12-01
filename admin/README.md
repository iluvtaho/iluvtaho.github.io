# Portfolio content dashboard

The admin page is available at:

https://iluvtaho.github.io/admin/

## How to add content

1. Open the dashboard and select a form.
2. Sign in to GitHub as **iluvtaho**.
3. Complete the GitHub Issue Form and submit it.
4. GitHub Actions validates the submission and opens a pull request.
5. Review the proposed JSON record and merge the pull request.
6. GitHub Pages publishes the updated static site.

The forms cover projects, experience, education, awards, and LinkedIn post links. Adding a LinkedIn link only lists the link and your summary on the portfolio; it does not publish to LinkedIn or import private profile data.

## One-time repository setting

Open **Settings → Actions → General → Workflow permissions** and enable:

**Allow GitHub Actions to create and approve pull requests**

The workflow uses the repository's built-in `GITHUB_TOKEN`, scoped to contents, pull requests, and issue comments. No personal access token is placed in website JavaScript.

## Data files

Approved entries are stored as JSON arrays:

- `data/projects.json`
- `data/experience.json`
- `data/education.json`
- `data/awards.json`
- `data/updates.json`

The public pages read these files at runtime. Text is inserted using DOM text nodes, and external links are restricted to HTTP(S).

## Visibility

This is a public GitHub Pages site backed by a public repository. Issue-form submissions are public GitHub issues, and pull requests are public. Do not submit private, confidential, or sensitive information.

Only issues opened by the GitHub account `iluvtaho` are processed by the workflow. Other users' issues with the dashboard prefixes are ignored.
