import { NextResponse } from "next/server";

import type { NextRequest } from "next/server";

import { PROJECTS } from "@/content/projects";

import { isPublicProject } from "@/lib/projects/project-utils";

const PROJECT_ROUTE_PREFIX = "/projects/";

const VALID_PROJECT_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/u;

const publicProjectSlugs = new Set(PROJECTS.filter(isPublicProject).map((project) => project.slug));

const PROJECT_NOT_FOUND_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta
    name="viewport"
    content="width=device-width, initial-scale=1"
  >
  <meta name="robots" content="noindex, nofollow">
  <meta name="color-scheme" content="light dark">

  <title>Project not found | Upetha Laksiluni</title>

  <meta
    name="description"
    content="The requested project is unavailable or has not been published."
  >

  <style>
    :root {
      color-scheme: dark;

      --background: #0b1120;
      --surface: #131d2d;
      --border: #344155;
      --text: #f8fafc;
      --muted: #b8c5d6;
      --accent: #67e8f9;
      --primary: #4338ca;
      --primary-hover: #3730a3;
      --button-text: #ffffff;

      font-family:
        Inter,
        system-ui,
        -apple-system,
        BlinkMacSystemFont,
        "Segoe UI",
        sans-serif;
    }

    @media (prefers-color-scheme: light) {
      :root {
        color-scheme: light;

        --background: #f1f5f9;
        --surface: #ffffff;
        --border: #cbd5e1;
        --text: #0f172a;
        --muted: #475569;
        --accent: #0e7490;
      }
    }

    *,
    *::before,
    *::after {
      box-sizing: border-box;
    }

    html {
      min-width: 0;
      min-height: 100%;
    }

    body {
      display: flex;
      flex-direction: column;
      min-height: 100vh;
      min-height: 100svh;
      margin: 0;
      background: var(--background);
      color: var(--text);
      line-height: 1.6;
      overflow-wrap: anywhere;
    }

    .site-header {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      padding: 1rem clamp(1rem, 4vw, 3rem);
      border-bottom: 1px solid var(--border);
    }

    .brand {
      color: var(--text);
      font-size: 1rem;
      font-weight: 700;
      text-decoration: none;
    }

    .site-header nav {
      display: flex;
      flex-wrap: wrap;
      gap: 1rem;
    }

    .site-header nav a {
      display: inline-flex;
      align-items: center;
      min-height: 44px;
      color: var(--muted);
      text-decoration: none;
    }

    .site-header nav a:hover {
      color: var(--accent);
      text-decoration: underline;
    }

    main {
      display: grid;
      flex: 1;
      place-items: center;
      width: 100%;
      min-width: 0;
      padding: clamp(1rem, 5vw, 4rem);
    }

    .error-card {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 1.25rem;
      width: 100%;
      max-width: 720px;
      min-width: 0;
      padding: clamp(1.25rem, 5vw, 3.5rem);
      border: 1px solid var(--border);
      border-radius: 1.25rem;
      background: var(--surface);
    }

    .eyebrow {
      margin: 0;
      color: var(--accent);
      font-size: 0.75rem;
      font-weight: 700;
      letter-spacing: 0.12em;
      text-transform: uppercase;
    }

    .error-code {
      margin: 0;
      color: var(--accent);
      font-size: clamp(3rem, 12vw, 6rem);
      font-weight: 700;
      line-height: 1;
    }

    h1 {
      margin: 0;
      font-size: clamp(1.75rem, 5vw, 2.75rem);
      font-weight: 700;
      line-height: 1.2;
    }

    .description {
      max-width: 60ch;
      margin: 0;
      color: var(--muted);
      font-size: 1rem;
      line-height: 1.8;
    }

    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
      width: 100%;
      margin-top: 0.5rem;
    }

    .button {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 0;
      min-height: 48px;
      padding: 0.75rem 1.25rem;
      border: 1px solid var(--border);
      border-radius: 0.625rem;
      color: var(--text);
      font-size: 0.875rem;
      font-weight: 600;
      text-align: center;
      text-decoration: none;
    }

    .button-primary {
      border-color: var(--primary);
      background: var(--primary);
      color: var(--button-text);
    }

    .button-primary:hover {
      background: var(--primary-hover);
    }

    .button-secondary:hover {
      border-color: var(--accent);
    }

    a:focus-visible {
      outline: 2px solid var(--accent);
      outline-offset: 4px;
    }

    footer {
      padding: 1.25rem;
      border-top: 1px solid var(--border);
      color: var(--muted);
      font-size: 0.8rem;
      text-align: center;
    }

    @media (max-width: 480px) {
      .actions {
        flex-direction: column;
      }

      .button {
        width: 100%;
      }
    }

    @media (forced-colors: active) {
      .error-card,
      .button,
      .site-header,
      footer {
        border-color: CanvasText;
      }

      .button {
        background: Canvas;
        color: LinkText;
      }

      a:focus-visible {
        outline-color: Highlight;
      }
    }
  </style>
</head>

<body>
  <header class="site-header">
    <a class="brand" href="/">
      Upetha Laksiluni
    </a>

    <nav aria-label="Recovery navigation">
      <a href="/">Home</a>
      <a href="/projects">Projects</a>
    </nav>
  </header>

  <main id="main-content">
    <section
      class="error-card"
      aria-labelledby="project-not-found-title"
      data-project-not-found
    >
      <p class="eyebrow">
        Project catalogue
      </p>

      <p class="error-code" aria-hidden="true">
        404
      </p>

      <h1 id="project-not-found-title">
        Project not found
      </h1>

      <p class="description">
        The requested project is unavailable or has
        not been published. You can return to the
        project catalogue to explore available
        engineering case studies.
      </p>

      <div class="actions">
        <a
          class="button button-primary"
          href="/projects"
        >
          Explore available projects
        </a>

        <a
          class="button button-secondary"
          href="/"
        >
          Return to homepage
        </a>
      </div>
    </section>
  </main>

  <footer>
    Upetha Laksiluni — Professional Portfolio
  </footer>
</body>
</html>`;

function createProjectNotFoundResponse(method: string): NextResponse {
  return new NextResponse(method === "HEAD" ? null : PROJECT_NOT_FOUND_HTML, {
    status: 404,

    headers: {
      "Content-Type": "text/html; charset=utf-8",

      "Cache-Control": "private, no-store, max-age=0",

      "X-Robots-Tag": "noindex, nofollow",

      "X-Content-Type-Options": "nosniff",

      "Referrer-Policy": "strict-origin-when-cross-origin",

      "Content-Security-Policy":
        "default-src 'none'; " +
        "style-src 'unsafe-inline'; " +
        "base-uri 'none'; " +
        "form-action 'none'; " +
        "frame-ancestors 'none'",
    },
  });
}

export function proxy(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl;

  if (pathname === "/projects" || pathname === "/projects/") {
    return NextResponse.next();
  }

  if (!pathname.startsWith(PROJECT_ROUTE_PREFIX)) {
    return NextResponse.next();
  }

  const slug = pathname.slice(PROJECT_ROUTE_PREFIX.length).replace(/\/$/u, "");

  const isValidSlug = VALID_PROJECT_SLUG.test(slug);

  if (!isValidSlug || !publicProjectSlugs.has(slug)) {
    return createProjectNotFoundResponse(request.method);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/projects/:path*"],
};
