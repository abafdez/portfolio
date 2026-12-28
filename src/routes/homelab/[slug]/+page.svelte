<script lang="ts">
	import LiveArticle from '#lib/components/LiveArticle.svelte';
	import { homelabTag } from '#lib/links.ts';
	import { m } from '#lib/i18n/index.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<LiveArticle
	collection="homelab"
	post={data.post}
	body={data.body}
	cover={data.cover}
	media={data.media}
	tagHref={homelabTag}
	section={m.navHomelab()}
	translated={data.translated}
	showStatus
/>
