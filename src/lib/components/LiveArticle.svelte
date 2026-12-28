<script lang="ts">
	// Renders an article (blog post, homelab post, or devlog entry) and overlays unsaved
	// CMS edits when loaded inside Sveltia CMS's Live Preview iframe.
	import type { Component } from 'svelte';
	import type { Picture } from '@sveltejs/enhanced-img';
	import type { ResolvedPathname } from '$app/types';
	import Seo from '#lib/components/Seo.svelte';
	import ArticleHeader from '#lib/components/ArticleHeader.svelte';
	import { updatedDay } from '#lib/content-dates.ts';
	import { readingTime } from '#lib/reading-time.ts';
	import { getLocale, languageTags } from '#lib/i18n/index.ts';
	import type { Locale } from '#lib/i18n/locales.ts';
	import type { Light } from '#lib/covers.ts';
	import { copyCode } from '#lib/markdown/copy.ts';
	import { setMarkdownLocale, setMarkdownMedia } from '#lib/markdown/context.ts';
	import type { Media } from '#lib/markdown/media.ts';
	import { getLiveEntry, resolveLiveAsset } from '#lib/live-preview.svelte.ts';

	interface ArticleData {
		title: string;
		date: string;
		tags?: string[];
		description?: string;
		draft?: boolean;
		cover?: string;
		minutes?: number;
		updated?: string;
		locale: Locale;
		reviewed?: boolean;
		path: string;
	}

	interface Props {
		collection: 'posts' | 'homelab' | 'devlog';
		post?: ArticleData;
		body?: Component;
		cover?: { picture: Picture; light?: Light; preview: string };
		media?: Media;
		tagHref: (tag: string) => ResolvedPathname;
		section: string;
		translated?: boolean;
		showStatus?: boolean;
	}

	let {
		collection,
		post,
		body: FallbackBody,
		cover,
		media,
		tagHref,
		section,
		translated = true,
		showStatus = false
	}: Props = $props();

	const live = $derived(getLiveEntry());
	const isLive = $derived(live?.collection === collection);

	const liveBodyText = $derived(
		isLive && typeof live?.data.body === 'string' ? live.data.body : undefined
	);

	const merged = $derived.by((): ArticleData => {
		const base: ArticleData = post ?? {
			title: '',
			date: '',
			locale: getLocale(),
			path: live?.path ?? ''
		};
		if (!isLive || !live) return base;
		const d = live.data;
		return {
			...base,
			title: d.title !== undefined ? String(d.title) : base.title,
			date: d.date !== undefined ? String(d.date) : base.date,
			description: d.description !== undefined ? String(d.description) : base.description,
			tags: Array.isArray(d.tags) ? d.tags.map(String) : base.tags,
			draft: d.draft !== undefined ? Boolean(d.draft) : base.draft,
			cover: d.cover !== undefined ? String(d.cover) : base.cover,
			reviewed: typeof d.reviewed === 'boolean' ? d.reviewed : base.reviewed,
			minutes: liveBodyText !== undefined ? readingTime(liveBodyText) : base.minutes,
			locale: live.locale ?? base.locale,
			path: live.path || base.path
		};
	});

	const coverSrc = $derived(
		isLive
			? ['./cover.avif', './cover.png', './cover.jpg', './cover.jpeg', './cover.webp']
					.map((p) => resolveLiveAsset(p))
					.find(Boolean)
			: undefined
	);

	const activeMedia: Media = {
		picture(file, src) {
			const liveUrl = isLive ? resolveLiveAsset(src) : '';
			if (liveUrl) return liveUrl;
			return media ? media.picture(file, src) : src;
		},
		url(file, src) {
			const liveUrl = isLive ? resolveLiveAsset(src) : '';
			if (liveUrl) return liveUrl;
			return media ? media.url(file, src) : src;
		},
		has(file, src) {
			if (isLive && resolveLiveAsset(src)) return true;
			return media ? media.has(file, src) : false;
		}
	};

	setMarkdownLocale(getLocale);
	setMarkdownMedia(() => activeMedia);

	let compiledBody = $state.raw<Component | undefined>(undefined);
	let compileError = $state('');

	$effect(() => {
		if (!isLive || liveBodyText === undefined) {
			compiledBody = undefined;
			compileError = '';
			return;
		}
		const source = liveBodyText;
		const file = merged.path || `new${merged.locale === 'es' ? '.es' : ''}.md`;
		let stale = false;
		const timer = setTimeout(() => {
			import('#lib/cms/mdsvex.svelte.ts')
				.then(({ compilePost }) => compilePost(source, file))
				.then(
					(component) => {
						if (stale) return;
						compiledBody = component;
						compileError = '';
					},
					(error: Error) => {
						if (!stale) compileError = error.message;
					}
				);
		}, 150);
		return () => {
			stale = true;
			clearTimeout(timer);
		};
	});

	const ActiveBody = $derived(isLive && compiledBody ? compiledBody : FallbackBody);
	const lang = $derived(merged.locale !== getLocale() ? languageTags[merged.locale] : undefined);
</script>

<Seo
	title={merged.title}
	{section}
	description={merged.description ?? ''}
	published={merged.date}
	modified={updatedDay(merged)}
	{translated}
	image={cover && merged.cover ? { src: cover.preview, alt: merged.cover } : undefined}
/>

<article class="sheet" data-pagefind-body data-pagefind-meta="section:{section}">
	<ArticleHeader
		{...merged}
		coverImage={cover?.picture}
		{coverSrc}
		light={cover?.light}
		status={showStatus ? (merged.draft ? 'draft' : 'published') : undefined}
		{tagHref}
	/>
	{#if compileError}
		<p class="preview-error" data-key-path="body">The build would stop here: {compileError}</p>
	{:else if ActiveBody}
		{#key `${merged.path}:${isLive}`}
			<div class="prose" {lang} data-key-path="body" {@attach copyCode}>
				<ActiveBody />
			</div>
		{/key}
	{/if}
</article>

<style>
	.preview-error {
		padding: var(--size-3);
		border: var(--border-size-1) solid var(--error, var(--brand));
		border-radius: var(--radius-2);
		font-family: var(--font-code);
		font-size: var(--font-size-0);
		white-space: pre-wrap;
	}
</style>
