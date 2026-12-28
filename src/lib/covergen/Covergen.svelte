<!--
	The cover picker (/covergen, dev only): every post and its drafts as the site would
	show them, to choose covers, fix scenes and make more drafts. plugin.ts serves it,
	server.ts does the work, with the same code as `pnpm covers`.
	The open post and draft are in the URL's hash, so a reload (Vite reloads the page when
	its code changes) comes back to them.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import { palettes, defaultPalette } from '#lib/palettes.ts';
	import type { Scene } from '../../../scripts/covers/scene.ts';
	import { currentPicture, draftPicture, getOverview, send, type Part } from './api.ts';
	import AltDialog from './AltDialog.svelte';
	import CoverPreview from './CoverPreview.svelte';
	import MakeDrafts from './MakeDrafts.svelte';
	import SceneForm from './SceneForm.svelte';
	import type { Alt, Draft, Overview, Post } from './types.ts';

	let data = $state.raw<Overview>();
	let message = $state('');

	// --- The posts, filtered ---
	const filters: Record<string, (post: Post) => boolean> = {
		All: () => true,
		'Cover to make': (post) => post.waiting || !post.record,
		'Drafts to choose from': (post) => post.drafts.length > 0,
		'Picture to review': (post) => post.record?.reviewed.picture === false,
		'Alt text to review': (post) => post.record?.reviewed.alt === false,
		'Made with an older style': (post) => post.record?.oldStyle === true,
		'No scene': (post) => !post.scene
	};
	let filter = $state('All');
	let section = $state<'all' | Post['section']>('all');
	let query = $state('');
	const posts = $derived(data?.posts ?? []);
	const inSection = $derived(posts.filter((p) => section === 'all' || p.section === section));
	const shown = $derived(
		inSection.filter(
			(post) =>
				filters[filter](post) &&
				`${post.title} ${post.slug}`.toLowerCase().includes(query.trim().toLowerCase())
		)
	);

	// --- The open post and draft ---
	const readHash = () => location.hash.slice(1).split('/');
	let [slug, seedText] = $state.raw(readHash());
	const post = $derived(posts.find((other) => other.slug === slug) ?? shown[0]);
	const drafts = $derived(post?.drafts ?? []);
	// The chosen one, else the newest.
	const draft = $derived(drafts.find((d) => d.seed === Number(seedText)) ?? drafts.at(-1));

	function open(nextSlug: string, seed?: number) {
		slug = nextSlug;
		seedText = seed === undefined ? '' : String(seed);
		history.replaceState(null, '', `#${slug}/${seedText}`);
	}

	// --- How it's shown ---
	let palette = $state(localStorage.getItem('palette') ?? defaultPalette);
	$effect(() => {
		if (palette === defaultPalette) delete document.documentElement.dataset.palette;
		else document.documentElement.dataset.palette = palette;
	});
	const views: [Part, string][] = [
		['cover', 'Cover'],
		['draft', 'As generated'],
		['neon', 'Neon mask'],
		['detail', 'Detail mask']
	];
	let view = $state<Part>('cover');

	const lightOf = (slug: string, d: Draft) => ({
		neon: draftPicture(slug, d, 'neon'),
		detail: draftPicture(slug, d, 'detail')
	});

	// --- Changes ---
	// Runs a change and shows what it did, or what went wrong.
	async function change(action: string, body: object, done: string) {
		try {
			data = await send(action, body);
			message = done;
			return true;
		} catch (error) {
			message = error instanceof Error ? error.message : String(error);
			return false;
		}
	}

	// The alt text dialog: to use the open draft, or to review the current cover's.
	let dialog = $state<'use' | 'review'>();

	async function reject() {
		if (!post || !draft) return;
		const { slug } = post;
		const { seed } = draft;
		// Stay near: the draft after it, or the one before.
		const i = drafts.indexOf(draft);
		const near = drafts[i + 1] ?? drafts[i - 1];
		if (await change('reject', { slug, seed }, `${seed} rejected, and deleted`))
			open(slug, near?.seed);
	}

	async function wait() {
		// Without a cover.yaml it's there until it has a cover.
		if (!post?.scene || (post.waiting && !post.record)) return;
		const next = !post.waiting;
		await change(
			'waiting',
			{ slug: post.slug, waiting: next },
			next ? 'On the list of covers to make' : 'Off the list: it keeps its cover'
		);
	}

	const reviewPicture = (picture: boolean) =>
		post &&
		change('review', { slug: post.slug, picture }, picture ? 'Picture reviewed' : 'Mark removed');

	async function saveAlt(alt: Alt) {
		if (!post) return;
		// Not through change(): the dialog shows its own problems.
		if (dialog === 'use') {
			data = await send('use', { slug: post.slug, seed: draft?.seed, ...alt });
			message = `${post.title}: it has a new cover. Review its picture and its alt text.`;
		} else {
			data = await send('reviewAlt', { slug: post.slug, ...alt });
			message = `${post.title}: alt text reviewed`;
		}
		dialog = undefined;
	}

	async function saveScene(scene: Scene) {
		if (!post) return false;
		return change('scene', { slug: post.slug, ...scene }, 'Saved to the list');
	}

	// --- Which posts get new drafts: the checked ones, or the open one ---
	let checked = $state<string[]>([]);
	const chosen = $derived(
		checked.length ? posts.filter((p) => checked.includes(p.slug)) : post ? [post] : []
	);

	// --- Keeping up: often while drafts are made, rarely otherwise ---
	onMount(() => {
		let timer: ReturnType<typeof setTimeout>;
		async function refresh() {
			try {
				if (!document.hidden) data = await getOverview();
			} catch {
				message = "The dev server isn't answering. Is pnpm dev running?";
			}
			timer = setTimeout(refresh, data?.busy ? 2000 : 10_000);
		}
		refresh();
		return () => clearTimeout(timer);
	});

	function onkeydown(event: KeyboardEvent) {
		const target = event.target as HTMLElement;
		// Not while typing, choosing an option or in the dialog, and not browser shortcuts.
		if (event.ctrlKey || event.metaKey || event.altKey || dialog) return;
		if (target.closest('input, textarea, select')) return;

		const move = <T,>(list: T[], item: T | undefined, by: number) =>
			list[Math.min(list.length - 1, Math.max(0, list.indexOf(item as T) + by))];
		const actions: Record<string, () => void> = {
			ArrowLeft: () => post && open(post.slug, move(drafts, draft, -1)?.seed),
			ArrowRight: () => post && open(post.slug, move(drafts, draft, 1)?.seed),
			k: () => shown.length && open(move(shown, post, -1).slug),
			j: () => shown.length && open(move(shown, post, 1).slug),
			u: () => draft && (dialog = 'use'),
			a: () => post?.record && (dialog = 'review'),
			x: () => void reject(),
			r: () => void wait()
		};
		if (!Object.hasOwn(actions, event.key)) return;
		event.preventDefault();
		actions[event.key]();
	}
</script>

<svelte:window
	{onkeydown}
	onhashchange={() => {
		[slug, seedText] = readHash();
	}}
/>

<div class="picker">
	<aside>
		<h1>Cover picker</h1>
		<p><a href="/">Site</a> · <a href="/admin">Content</a></p>
		<label>Find a post <input type="search" bind:value={query} /></label>
		<label>
			Section
			<select bind:value={section}>
				<option value="all">Blog and homelab</option>
				<option value="blog">Blog</option>
				<option value="homelab">Homelab</option>
			</select>
		</label>
		<label>
			Show
			<select bind:value={filter}>
				{#each Object.entries(filters) as [name, test] (name)}
					<option value={name}>{name} ({inSection.filter(test).length})</option>
				{/each}
			</select>
		</label>
		<div class="row">
			<button type="button" onclick={() => (checked = shown.map((p) => p.slug))}>
				Check all {shown.length}
			</button>
			<button type="button" disabled={!checked.length} onclick={() => (checked = [])}>
				Clear {checked.length}
			</button>
		</div>
		<ul>
			{#each shown as item (item.slug)}
				<li class:open={item === post}>
					<input
						type="checkbox"
						value={item.slug}
						bind:group={checked}
						aria-label="New drafts for {item.title}"
					/>
					<button
						type="button"
						aria-current={item === post ? 'true' : undefined}
						onclick={() => open(item.slug)}
						{@attach (button) => {
							if (item === post) button.scrollIntoView({ block: 'nearest' });
						}}
					>
						{item.title}
						<small>
							{[
								`${item.drafts.length} drafts`,
								(item.waiting || !item.record) && 'cover to make',
								item.record?.reviewed.picture === false && 'picture to review',
								item.record?.reviewed.alt === false && 'alt to review',
								!item.scene && 'no scene'
							]
								.filter(Boolean)
								.join(', ')}
						</small>
					</button>
				</li>
			{:else}
				<li>{data ? 'No posts here' : 'Loading…'}</li>
			{/each}
		</ul>
	</aside>

	<main>
		<p class="message" role="status">{message}</p>

		{#if post}
			<header>
				<h2>{post.title}</h2>
				<label>
					Theme
					<select bind:value={palette}>
						{#each palettes as { id, name } (id)}<option value={id}>{name}</option>{/each}
					</select>
				</label>
				<fieldset>
					<legend>View</legend>
					{#each views as [value, name] (value)}
						<label><input type="radio" name="view" {value} bind:group={view} /> {name}</label>
					{/each}
				</fieldset>
			</header>

			<div class="compare">
				<section>
					<h3>
						{#if draft}
							Draft {draft.seed}
							{#if draft.outdated}<span class="badge">
									made before the scene or style changed
								</span>{/if}
							<small>{draft.steps} steps{draft.layout ? ', from the layout' : ''}</small>
						{:else}
							No drafts yet
						{/if}
					</h3>
					{#if draft}
						{@const cover = draftPicture(post.slug, draft, 'cover')}
						{@const light = lightOf(post.slug, draft)}
						{#key `${post.slug}/${draft.seed}`}
							{#if view === 'cover'}
								<CoverPreview src={cover} {light} alt="Draft {draft.seed}" />
							{:else}
								<div class:mask={view !== 'draft'}>
									<CoverPreview
										src={draftPicture(post.slug, draft, view)}
										alt="Draft {draft.seed}, {view}"
									/>
								</div>
							{/if}
							<div class="cards">
								<CoverPreview src={cover} {light} card alt="Its card" />
								<CoverPreview src={cover} {light} card grey alt="Its card in grey" />
							</div>
						{/key}
					{/if}
				</section>

				<section>
					<h3>Current cover</h3>
					{#if post.cover}
						{@const cover = currentPicture(post.slug, post.cover, 'cover')}
						{@const light = post.cover.masks
							? {
									neon: currentPicture(post.slug, post.cover, 'neon'),
									detail: currentPicture(post.slug, post.cover, 'detail')
								}
							: undefined}
						{#key cover}
							<CoverPreview src={cover} {light} alt={post.alt.en} />
							<div class="cards">
								<CoverPreview src={cover} {light} card alt="Its card" />
								<CoverPreview src={cover} {light} card grey alt="Its card in grey" />
							</div>
						{/key}
					{:else}
						<p>It has none.</p>
					{/if}
					{#if post.record}
						{@const { reviewed, made, credits, oldStyle } = post.record}
						<div class="row">
							<label>
								<input
									type="checkbox"
									bind:checked={() => reviewed.picture, (value) => void reviewPicture(value)}
								/>
								Picture reviewed
							</label>
							<button type="button" onclick={() => (dialog = 'review')}>
								{reviewed.alt ? 'Alt text reviewed' : 'Review the alt text'} <kbd>A</kbd>
							</button>
							{#if reviewed.alt}
								<button
									type="button"
									onclick={() =>
										change('reviewAlt', { slug: post.slug, reviewed: false }, 'Mark removed')}
								>
									Remove its mark
								</button>
							{/if}
							{#if oldStyle}<span class="badge">made with an older style</span>{/if}
						</div>
						<details>
							<summary>How it was made</summary>
							<p>
								Seed {made.seed}, {made.steps} steps{made.layout ? ', from the layout' : ''}, {made.width}
								× {made.height}, {made.date}.
								{credits.model.name} by {credits.model.by} ({credits.model.licence}), in {credits.app}.
							</p>
							<p>{made.prompt}</p>
						</details>
					{:else if post.cover}
						<p>It has no cover.yaml: it's from before Krea.</p>
					{/if}
				</section>
			</div>

			<div class="row">
				<button class="main" type="button" disabled={!draft} onclick={() => (dialog = 'use')}>
					Use this cover <kbd>U</kbd>
				</button>
				<button type="button" disabled={!draft} onclick={reject}>
					Reject and delete <kbd>X</kbd>
				</button>
				<button
					type="button"
					aria-pressed={post.waiting}
					disabled={!post.scene || (post.waiting && !post.record)}
					onclick={wait}
				>
					{post.waiting ? 'On the list of covers to make' : 'Make a new cover'} <kbd>R</kbd>
				</button>
				{#if post.reason}<small>{post.reason}</small>{/if}
				<small><kbd>←</kbd> <kbd>→</kbd> drafts, <kbd>J</kbd> <kbd>K</kbd> posts</small>
			</div>

			<ul class="strip" aria-label="Drafts">
				{#each drafts as item (item.seed)}
					<li>
						<button
							type="button"
							aria-current={item === draft ? 'true' : undefined}
							onclick={() => open(post.slug, item.seed)}
						>
							<img src={draftPicture(post.slug, item, 'cover')} alt="" />
							{item.seed}
						</button>
					</li>
				{/each}
			</ul>

			<div class="forms">
				<section>
					<h3>Scene</h3>
					{#key post.slug}<SceneForm
							scene={post.scene}
							bases={data!.bases}
							onsave={saveScene}
						/>{/key}
				</section>
				<section>
					<h3>New drafts for {checked.length ? 'the checked posts' : 'this post'}</h3>
					<MakeDrafts
						posts={chosen.filter((p) => p.scene).map((p) => p.slug)}
						withoutScene={chosen.filter((p) => !p.scene).map((p) => p.title)}
						steps={data!.steps}
						busy={data!.busy}
						job={data!.job}
						ondraft={(options) => change('draft', options, 'Making drafts…')}
						onstop={() => change('stop', {}, 'Stopping: it finishes cleanly first')}
						onfree={() => change('free', {}, 'Freeing the memory…')}
					/>
				</section>
			</div>
		{/if}
	</main>
</div>

{#if post && (dialog === 'review' || (dialog === 'use' && draft))}
	<AltDialog
		{post}
		draft={dialog === 'use' ? draft : undefined}
		onsave={saveAlt}
		onclose={() => (dialog = undefined)}
	/>
{/if}

<style>
	/* The site's body is a grid for its header, main and footer: not this page. */
	:global(body) {
		display: block;
	}

	.picker {
		display: grid;
		grid-template-columns: 20rem minmax(0, 1fr);
		min-block-size: 100vh;
		background: var(--surface-1);
	}

	/* The controls of this page, its forms and its dialog. */
	:global(
		:is(.picker, dialog) :is(input:not([type='checkbox'], [type='radio']), select, textarea, button)
	) {
		padding: var(--size-1) var(--size-2);
		border: 1px solid var(--text-2);
		border-radius: var(--radius-2);
		background: var(--surface-2);
		color: var(--text-1);
		font: inherit;
	}

	:global(:is(.picker, dialog) textarea) {
		inline-size: 100%;
	}

	:global(:is(.picker, dialog) button:not(:disabled)) {
		cursor: pointer;
	}

	:global(:is(.picker, dialog) button:disabled) {
		opacity: 0.5;
	}

	:global(:is(.picker, dialog) button.main) {
		border-color: var(--brand);
		background: var(--brand);
		color: var(--surface-1);
	}

	:global(.picker :is([type='checkbox'], [type='radio'])) {
		accent-color: var(--brand);
	}

	h1,
	h2 {
		font-size: var(--font-size-4);
	}

	h3 {
		margin-block-end: var(--size-2);
		font-size: var(--font-size-2);
	}

	small {
		color: var(--text-2);
		font-size: var(--font-size-0);
	}

	aside {
		position: sticky;
		inset-block-start: 0;
		display: grid;
		grid-template-rows: repeat(6, auto) minmax(0, 1fr);
		gap: var(--size-2);
		block-size: 100vh;
		padding: var(--size-3);
		border-inline-end: 1px solid var(--surface-3);

		& > label {
			display: grid;
		}
	}

	ul {
		padding: 0;
		list-style: none;
	}

	aside ul {
		overflow-y: auto;
	}

	li {
		max-inline-size: none;
	}

	aside li {
		display: flex;
		align-items: center;
		gap: var(--size-2);
		padding-inline-start: var(--size-1);
		border-inline-start: 3px solid transparent;

		&.open {
			border-color: var(--brand);
			background: var(--surface-2);
		}

		& button {
			flex: 1;
			border: 0;
			background: none;
			text-align: start;
		}

		& small {
			display: block;
		}
	}

	main {
		display: grid;
		align-content: start;
		gap: var(--size-3);
		inline-size: auto;
		max-inline-size: none;
		margin: 0;
		padding: var(--size-3) var(--size-5);
	}

	.message {
		min-block-size: 1lh;
		color: var(--brand);
	}

	header,
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--size-2) var(--size-4);
	}

	fieldset {
		display: flex;
		gap: var(--size-3);
		margin: 0;
		padding: 0;
		border: 0;
	}

	legend {
		float: inline-start;
		padding-inline-end: var(--size-3);
	}

	.compare {
		display: grid;
		grid-template-columns: 3fr 2fr;
		gap: var(--size-4);
	}

	.cards {
		display: flex;
		flex-wrap: wrap;
		gap: var(--size-2);
		margin-block-start: var(--size-2);
	}

	/* The masks are black on nothing. */
	.mask :global(.cover) {
		background: white;
	}

	.badge {
		padding-inline: var(--size-2);
		border: 1px solid var(--brand);
		border-radius: var(--radius-2);
		font-size: var(--font-size-0);
	}

	.strip {
		display: flex;
		gap: var(--size-2);
		padding-block-end: var(--size-2);
		overflow-x: auto;

		& button {
			display: grid;
			gap: var(--size-1);
			inline-size: 11rem;

			&[aria-current] {
				border-color: var(--brand);
				outline: 1px solid var(--brand);
			}
		}

		& img {
			inline-size: 100%;
			aspect-ratio: 16 / 9;
			border-radius: var(--radius-1);
			background: black;
			object-fit: cover;
		}
	}

	.forms {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: var(--size-5);
		padding-block-start: var(--size-3);
		border-block-start: 1px solid var(--surface-3);
	}

	@media (width < 70rem) {
		.picker,
		.compare,
		.forms {
			grid-template-columns: minmax(0, 1fr);
		}

		aside {
			position: static;
			block-size: 24rem;
		}
	}
</style>
