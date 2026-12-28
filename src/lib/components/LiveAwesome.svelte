<script lang="ts">
	// Renders an Awesome list page and overlays unsaved CMS edits when loaded inside
	// Sveltia CMS's Live Preview iframe.
	import Seo from '#lib/components/Seo.svelte';
	import AwesomeListView from '#lib/awesome/AwesomeList.svelte';
	import type { AwesomeLink, AwesomeList, Category } from '#lib/awesome/awesome.ts';
	import TranslationStatus from '#lib/components/TranslationStatus.svelte';
	import Glyph from '#lib/components/Glyph.svelte';
	import { getLocale, languageTags, m } from '#lib/i18n/index.ts';
	import type { Locale } from '#lib/i18n/locales.ts';
	import { getLiveEntry } from '#lib/live-preview.svelte.ts';

	interface Props {
		list?: AwesomeList;
		translated?: boolean;
	}

	let { list: baseList, translated: baseTranslated = true }: Props = $props();

	const live = $derived(getLiveEntry());
	const isLive = $derived(live?.collection === 'awesome');

	function pickText(value: unknown, locale: Locale): string {
		if (typeof value === 'string') return value;
		if (value && typeof value === 'object') {
			const record = value as Record<string, unknown>;
			return String(record[locale] ?? record.en ?? '');
		}
		return '';
	}

	const toId = (name: string) =>
		name
			.toLowerCase()
			.replace(/[^a-z0-9]+/g, '-')
			.replace(/^-|-$/g, '');

	const list = $derived.by((): AwesomeList => {
		const locale = getLocale();
		const fallback: AwesomeList = baseList ?? {
			slug: live?.slug ?? '',
			title: '',
			description: '',
			updated: '',
			categories: [],
			tags: [],
			count: 0
		};
		if (!isLive || !live) return fallback;

		const d = live.data;
		const rawCategories = Array.isArray(d.categories) ? d.categories : [];
		const categories: Category[] = rawCategories.map((rawCat) => {
			const cat = (rawCat && typeof rawCat === 'object' ? rawCat : {}) as Record<string, unknown>;
			const rawLinks = Array.isArray(cat.links) ? cat.links : [];
			const links: AwesomeLink[] = rawLinks.map((rawLink) => {
				const link = (rawLink && typeof rawLink === 'object' ? rawLink : {}) as Record<
					string,
					unknown
				>;
				const url = String(link.url ?? 'https://');
				return {
					title: String(link.title ?? ''),
					url: (url.startsWith('https://') ? url : `https://${url}`) as `https://${string}`,
					description: pickText(link.description, locale),
					tags: Array.isArray(link.tags) ? link.tags.map(String) : []
				};
			});
			return {
				name: pickText(cat.name, locale),
				id: toId(pickText(cat.name, 'en')),
				links
			};
		});

		const tags = [...new Set(categories.flatMap((c) => c.links.flatMap((l) => l.tags)))].sort();
		const count = categories.reduce((sum, c) => sum + c.links.length, 0);

		return {
			slug: live.slug || fallback.slug,
			title: pickText(d.title, locale) || fallback.title,
			description: pickText(d.description, locale) || fallback.description,
			glyph: fallback.glyph,
			updated: d.updated !== undefined ? String(d.updated) : fallback.updated,
			categories,
			tags,
			count
		};
	});

	const translated = $derived.by(() => {
		if (!isLive || !live) return baseTranslated;
		const desc = live.data.description;
		return Boolean(
			desc &&
			typeof desc === 'object' &&
			typeof (desc as Record<string, unknown>)[getLocale()] === 'string'
		);
	});

	const lang = $derived(translated ? undefined : languageTags.en);
</script>

<Seo title={list.title} section={m.awesomeTitle()} description={list.description} {translated} />

<header
	class="sheet"
	data-morph-page
	data-pagefind-body
	data-pagefind-meta="section:{m.awesomeTitle()}"
>
	<div class="title-row">
		{#if list.glyph}<span class="icon"><Glyph glyph={list.glyph} size="2.75rem" /></span>{/if}
		<h1 {lang} data-morph="title" data-key-path="title">{list.title}</h1>
	</div>
	<p {lang} data-morph="description" data-key-path="description">{list.description}</p>
	<p class="meta" data-morph="meta" data-key-path="updated">
		{m.awesomeLinkCount({ count: list.count })} · {m.awesomeUpdated()}
		<time datetime={list.updated}>{list.updated}</time>
		<TranslationStatus locale={translated ? getLocale() : 'en'} />
	</p>
</header>

<div data-key-path="categories">
	{#key list.slug}
		<AwesomeListView {list} {lang} />
	{/key}
</div>

<style>
	.title-row {
		display: flex;
		align-items: center;
		gap: var(--size-3);
	}

	.icon {
		display: grid;
		flex: none;
		place-items: center;
		padding: var(--size-2);
		border: var(--border-size-1) solid var(--surface-3);
		border-radius: var(--radius-3);
		background: color-mix(in oklab, var(--brand) 10%, var(--surface-2));
		color: var(--brand);
	}

	p {
		max-inline-size: var(--reading-width);
		margin-block-start: var(--size-2);
		color: var(--text-2);
	}

	.meta {
		font-family: var(--font-label);
		font-size: var(--font-size-0);
	}
</style>
