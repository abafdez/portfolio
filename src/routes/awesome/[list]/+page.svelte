<script lang="ts">
	import LiveAwesome from '#lib/components/LiveAwesome.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<LiveAwesome list={data.list} translated={data.translated} />
