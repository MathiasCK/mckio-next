type JsonLd = Record<string, unknown>;

export const organizationJsonLd = ({
	name,
	url,
	logo,
	sameAs,
}: {
	name: string;
	url: string;
	logo?: string;
	sameAs?: string[];
}): JsonLd => ({
	"@context": "https://schema.org",
	"@type": "Organization",
	name,
	url,
	...(logo ? { logo } : {}),
	...(sameAs?.length ? { sameAs } : {}),
});

export const websiteJsonLd = ({
	name,
	url,
	searchUrl,
}: {
	name: string;
	url: string;
	searchUrl?: string;
}): JsonLd => ({
	"@context": "https://schema.org",
	"@type": "WebSite",
	name,
	url,
	...(searchUrl
		? {
				potentialAction: {
					"@type": "SearchAction",
					target: `${searchUrl}?q={search_term_string}`,
					"query-input": "required name=search_term_string",
				},
			}
		: {}),
});

export const breadcrumbJsonLd = (
	items: { name: string; url: string }[],
): JsonLd => ({
	"@context": "https://schema.org",
	"@type": "BreadcrumbList",
	itemListElement: items.map((item, i) => ({
		"@type": "ListItem",
		position: i + 1,
		name: item.name,
		item: item.url,
	})),
});
