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

## Previewing a side branch before merging

The regular GitHub Pages URL publishes the repository's configured source branch; it does not create a separate website URL for every branch. GitHub Pages supports choosing a publishing branch/folder or publishing through a custom Actions workflow, but a branch preview needs a separate preview deployment setup.

For this static HTML/CSS/JavaScript site, the simplest private-to-your-computer preview is:

1. Clone the repository or open it in GitHub Desktop.
2. Fetch branches and switch to `feature/portfolio-admin-dashboard`.
3. Open a terminal in the repository root.
4. Run `py -m http.server 8000` on Windows (or `python -m http.server 8000` where Python is the command).
5. Open `http://localhost:8000/` and `http://localhost:8000/admin/`.

This displays the selected branch locally without changing the public site. Stop the server with Ctrl+C.

For a shareable online preview URL on every pull request, a separate preview host such as Cloudflare Pages can create PR preview deployments. That requires connecting the repository and choosing the production branch; it is not currently configured for this GitHub Pages repository.

## Project image uploads

The project issue form includes a GitHub upload control for project images. Accepted image types are PNG, JPG, JPEG, GIF, SVG, and WebP (up to 10 MB per image, per GitHub's form schema limits). Uploaded images are stored as GitHub issue attachments; their HTTPS attachment links are saved in the project's `images` array and rendered as a gallery on the portfolio card. They are not copied into the repository's `assets/img` directory.

## Editing and deleting entries

The dashboard's **Manage published entries** section lists the records in the five JSON files and shows each record ID.

- To edit: click **Copy JSON**, open **Edit / delete**, select **Edit**, choose the category, enter the record ID, and paste the complete JSON. Keep the `id` unchanged, edit the fields, then submit.
- To delete: open **Edit / delete**, select **Delete**, choose the category, and enter the record ID. No replacement JSON is required.
- Both requests create a pull request. Review and merge it to publish the change.

The manager includes the portfolio's existing project cards and About-page experience/education/award entries. The individual long-form project detail pages and blog posts remain static HTML and are not edited by these JSON requests.
