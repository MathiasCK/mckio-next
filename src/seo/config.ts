import type { Metadata, MetadataRoute } from "next";

export type SitemapRoute = {
	path: string;
	lastModified?: string | Date;
	changeFrequency?: MetadataRoute.Sitemap[number]["changeFrequency"];
	priority?: number;
};

export type SeoConfig = {
	baseUrl: string;
	siteName: string;
	locales: readonly string[];
	defaultLocale: string;
	ogLocales?: Record<string, string>;
	titleTemplate?: string;
	index?: boolean;
};

export type Alternates = {
	canonical: string;
	languages: Record<string, string>;
};

const stripTrailingSlash = (value: string) => value.replace(/\/+$/, "");

const normalizePath = (pathname: string) => {
	if (!pathname || pathname === "/") return "";
	const withLeadingSlash = pathname.startsWith("/") ? pathname : `/${pathname}`;
	return stripTrailingSlash(withLeadingSlash);
};

export const createSeo = (config: SeoConfig) => {
	const baseUrl = stripTrailingSlash(config.baseUrl);
	const index = config.index ?? false;

	const absoluteUrl = (pathname = "/") => {
		const path = normalizePath(pathname);
		return path ? `${baseUrl}${path}` : `${baseUrl}/`;
	};

	const localizedUrl = (locale: string, pathname = "/") =>
		`${baseUrl}/${locale}${normalizePath(pathname)}`;

	const ogLocale = (locale: string) => config.ogLocales?.[locale] ?? locale;

	const alternates = (locale: string, pathname = "/"): Alternates => {
		const languages: Record<string, string> = {};

		for (const supported of config.locales) {
			languages[supported] = localizedUrl(supported, pathname);
		}
		languages["x-default"] = localizedUrl(config.defaultLocale, pathname);

		return {
			canonical: localizedUrl(locale, pathname),
			languages,
		};
	};

	const applyTemplate = (title?: string) => {
		if (!title) return config.siteName;
		return config.titleTemplate
			? config.titleTemplate.replace("%s", title)
			: title;
	};

	const buildMetadata = ({
		title,
		description,
		locale,
		pathname = "/",
		images,
		index: pageIndex,
	}: {
		title?: string;
		description?: string;
		locale: string;
		pathname?: string;
		images?: string[];
		index?: boolean;
	}): Metadata => {
		const fullTitle = applyTemplate(title);
		const url = localizedUrl(locale, pathname);
		const indexable = pageIndex ?? index;

		return {
			metadataBase: new URL(baseUrl),
			title: { absolute: fullTitle },
			description,
			alternates: alternates(locale, pathname),
			openGraph: {
				type: "website",
				siteName: config.siteName,
				title: fullTitle,
				description,
				url,
				locale: ogLocale(locale),
				alternateLocale: config.locales
					.filter((supported) => supported !== locale)
					.map(ogLocale),
				images,
			},
			twitter: {
				card: images?.length ? "summary_large_image" : "summary",
				title: fullTitle,
				description,
				images,
			},
			robots: indexable
				? { index: true, follow: true }
				: { index: false, follow: false },
		};
	};

	const buildSitemap = (routes: SitemapRoute[]): MetadataRoute.Sitemap =>
		routes.map((route) => {
			const { canonical, languages } = alternates(
				config.defaultLocale,
				route.path,
			);

			return {
				url: canonical,
				lastModified: route.lastModified,
				changeFrequency: route.changeFrequency,
				priority: route.priority,
				alternates: { languages },
			};
		});

	const buildRobots = (): MetadataRoute.Robots => ({
		rules: {
			userAgent: "*",
			...(index ? { allow: "/" } : { disallow: "/" }),
		},
		sitemap: absoluteUrl("/sitemap.xml"),
		host: baseUrl,
	});

	return {
		config: { ...config, baseUrl, index },
		absoluteUrl,
		localizedUrl,
		ogLocale,
		alternates,
		buildMetadata,
		buildSitemap,
		buildRobots,
	};
};

export type Seo = ReturnType<typeof createSeo>;
