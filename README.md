# ▲ @mckio/next

Next.js helpers 🧩 — one subpath per concern, zero runtime dependencies 🪶.

| Subpath | What it does |
| --- | --- |
| [`@mckio/next/seo`](#-mckionextseo) | Locale-aware metadata, `hreflang` alternates, sitemap, robots and JSON-LD |

## 📥 Install

```bash
bun add @mckio/next
# or: npm i @mckio/next
```

`next` is a **peer** dependency (`^15 || ^16`) — the package only imports its types, so nothing is bundled twice. Ships compiled ESM + `.d.ts`, so it works without `transpilePackages`.

---

## 🌍 `@mckio/next/seo`

One `createSeo()` call per app. Everything it returns is a **Next-native shape** — hand it straight to `generateMetadata`, `app/sitemap.ts` and `app/robots.ts` with no adapters.

```ts
// lib/seo.ts
import { createSeo } from "@mckio/next/seo";

export const seo = createSeo({
  baseUrl: process.env.SITE_URL!,
  siteName: "Acme",
  locales: ["en", "no"],
  defaultLocale: "en",
  ogLocales: { en: "en_US", no: "nb_NO" },
  titleTemplate: "%s · Acme",
  index: true,
});
```

> ⚠️ `index` defaults to **`false`** 🙈 — a new app is `noindex` + `disallow` until you opt in. That's deliberate: a private dashboard leaking into search is the costlier mistake.

### 🏷️ Metadata

```ts
// app/[locale]/about/page.tsx
export const generateMetadata = async ({ params }) => {
  const { locale } = await params;

  return seo.buildMetadata({
    title: "About",
    description: "Who we are.",
    locale,
    pathname: "/about",
    images: ["/og/about.png"],
  });
};
```

You get `metadataBase`, an absolute title, a **self-referencing canonical**, `hreflang` alternates for every locale plus `x-default` → the default locale, Open Graph (with `alternateLocale`), Twitter (`summary_large_image` when there are images, else `summary`), and `robots`. Pass `index` per page to override the global default.

### 🗺️ Sitemap & robots

```ts
// app/sitemap.ts
import type { MetadataRoute } from "next";
import { seo } from "@/lib/seo";

const sitemap = (): MetadataRoute.Sitemap =>
  seo.buildSitemap([
    { path: "/", changeFrequency: "weekly", priority: 1 },
    { path: "/about", changeFrequency: "monthly" },
  ]);

export default sitemap;
```

Each route becomes **one entry** at the default-locale URL carrying `alternates.languages` for the rest — the shape Google wants, rather than one near-duplicate entry per locale.

```ts
// app/robots.ts
import { seo } from "@/lib/seo";

const robots = () => seo.buildRobots();

export default robots;
```

### 🧬 JSON-LD

```ts
import { organizationJsonLd, websiteJsonLd, breadcrumbJsonLd } from "@mckio/next/seo";

<script
  type="application/ld+json"
  dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd({ name: "Acme", url })) }}
/>
```

| Builder | Produces |
| --- | --- |
| `organizationJsonLd` | `Organization` — optional `logo`, `sameAs` |
| `websiteJsonLd` | `WebSite` — optional `SearchAction` from `searchUrl` |
| `breadcrumbJsonLd` | `BreadcrumbList` — positions filled in for you |

### 📖 API

| Export | Kind | What it does |
| --- | --- | --- |
| `createSeo` | function | The factory — everything below hangs off its return value |
| `absoluteUrl` | method | `/foo` → `https://site.com/foo`, trailing slashes normalized |
| `localizedUrl` | method | `("no", "/foo")` → `https://site.com/no/foo` |
| `ogLocale` | method | App locale → OG locale (`no` → `nb_NO`) |
| `alternates` | method | `{ canonical, languages }` incl. `x-default` |
| `buildMetadata` | method | A full Next `Metadata` object |
| `buildSitemap` | method | `MetadataRoute.Sitemap` with per-entry language alternates |
| `buildRobots` | method | `MetadataRoute.Robots` incl. `sitemap` + `host` |
| `config` | property | The resolved config (normalized `baseUrl`, defaulted `index`) |
| `SeoConfig` `SitemapRoute` `Alternates` `Seo` | types | |

---

## 🚀 Releasing

Published from a local machine 💻 — no GitHub Actions.

```bash
bun run changeset   # 1️⃣ describe the change
git push            # 2️⃣ the release must match the remote
bun run deploy      # 3️⃣ version, typecheck, build, inspect, publish, push
```

`deploy` refuses to run on a dirty tree, off `main`, with unpushed commits, or with no pending changeset 🚦. It commits and tags **before** publishing and pushes only after npm accepts, so a failed publish leaves nothing on the remote. Add `--yes` to skip the confirmation prompt.
