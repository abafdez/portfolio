<script lang="ts">
	import LiveArticle from '#lib/components/LiveArticle.svelte';
	import { devlogTag } from '#lib/links.ts';
	import { m } from '#lib/i18n/index.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<LiveArticle
	collection="devlog"
	post={data.entry}
	body={data.body}
	media={data.media}
	tagHref={devlogTag}
	section={m.devlogTitle()}
	translated={data.translated}
/>
