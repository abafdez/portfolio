// Sveltia CMS Live Preview protocol client (v1).
// When the site is loaded inside the CMS preview iframe, this connects via MessageChannel,
// answers keep-alive pings, receives unsaved draft updates (`sveltia-cms:entry`), and
// syncs scrolling/focus between the editor and the previewed page.
import { baseLocale, locales, type Locale } from '#lib/i18n/locales.ts';

export interface LiveAsset {
	path: string;
	url: string;
	file: File;
}

export interface LiveFile {
	path: string;
	content: string | null;
}

export interface LiveEntry {
	collection: string;
	file?: string;
	locale: Locale;
	slug: string;
	path: string;
	isNew: boolean;
	data: Record<string, unknown>;
	files: LiveFile[];
	assets: LiveAsset[];
}

let entry = $state.raw<LiveEntry | undefined>(undefined);
let assetUrls = $state.raw<Map<string, string>>(new Map());

export function getLiveEntry(): LiveEntry | undefined {
	return entry;
}

export function getLiveAssetUrls(): Map<string, string> {
	return assetUrls;
}

// Resolve a `./file` or CMS `blob:` reference against unsaved live-preview assets first,
// then fall back to the page's built media map.
export function resolveLiveAsset(path: string, fallbackMedia?: Record<string, string>): string {
	return (
		assetUrls.get(path) ??
		assetUrls.get(path.replace(/^\.\//, '')) ??
		fallbackMedia?.[path] ??
		fallbackMedia?.[path.replace(/^\.\//, '')] ??
		''
	);
}

function toLocale(value: unknown): Locale {
	return locales.find((l) => l === value) ?? baseLocale;
}

// Build lookup keys for unsaved File objects sent by the CMS so both `./file.png`,
// `content/.../file.png`, and the parent's `blob:` URL resolve inside an opaque-origin iframe.
export function buildAssetMap(
	assets: LiveAsset[],
	createUrl: (file: File) => string = (file) => URL.createObjectURL(file)
): { map: Map<string, string>; created: string[] } {
	const map = new Map<string, string>();
	const created: string[] = [];
	for (const asset of assets) {
		if (!asset?.file) continue;
		const localUrl = createUrl(asset.file);
		created.push(localUrl);
		const name = asset.path.split('/').pop();
		if (asset.path) map.set(asset.path, localUrl);
		if (asset.url) map.set(asset.url, localUrl);
		if (name) {
			map.set(name, localUrl);
			map.set(`./${name}`, localUrl);
		}
	}
	return { map, created };
}

export function connectLivePreview(): () => void {
	if (typeof window === 'undefined' || window.parent === window) return () => {};

	const channel = new MessageChannel();
	let activeUrls: string[] = [];

	const revokeActive = () => {
		for (const url of activeUrls) URL.revokeObjectURL(url);
		activeUrls = [];
	};

	channel.port1.onmessage = ({ data: message }: MessageEvent<Record<string, unknown>>) => {
		if (!message || typeof message !== 'object') return;

		if (message.type === 'sveltia-cms:ping') {
			channel.port1.postMessage({ type: 'sveltia-cms:pong' });
			return;
		}

		if (message.type === 'sveltia-cms:scroll-to' && typeof message.keyPath === 'string') {
			const target = document.querySelector(`[data-key-path="${CSS.escape(message.keyPath)}"]`);
			target?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
			return;
		}

		if (message.type === 'sveltia-cms:entry' && message.version === 1) {
			revokeActive();
			const assets = Array.isArray(message.assets) ? (message.assets as LiveAsset[]) : [];
			const { map, created } = buildAssetMap(assets);
			activeUrls = created;
			assetUrls = map;
			entry = {
				collection: String(message.collection ?? ''),
				file: typeof message.file === 'string' ? message.file : undefined,
				locale: toLocale(message.locale),
				slug: String(message.slug ?? ''),
				path: String(message.path ?? ''),
				isNew: Boolean(message.isNew),
				data:
					message.data && typeof message.data === 'object'
						? (message.data as Record<string, unknown>)
						: {},
				files: Array.isArray(message.files) ? (message.files as LiveFile[]) : [],
				assets
			};
		}
	};

	const onClick = (event: MouseEvent) => {
		const target = event.target as Element | null;
		if (!target) return;
		const link = target.closest('a, area');
		if (link) {
			const href = link.getAttribute('href') ?? '';
			if (!href.startsWith('#')) event.preventDefault();
			return;
		}
		if (target.closest('button, summary, input, select, textarea')) return;
		const keyEl = target.closest('[data-key-path]');
		const keyPath = keyEl?.getAttribute('data-key-path');
		if (keyPath) channel.port1.postMessage({ type: 'sveltia-cms:focus', keyPath });
	};

	const onAuxClick = (event: MouseEvent) => {
		const target = event.target as Element | null;
		if (target?.closest('a, area')) event.preventDefault();
	};

	const onSubmit = (event: SubmitEvent) => {
		event.preventDefault();
	};

	document.addEventListener('click', onClick, true);
	document.addEventListener('auxclick', onAuxClick, true);
	document.addEventListener('submit', onSubmit, true);
	window.parent.postMessage({ type: 'sveltia-cms:ready', version: 1 }, '*', [channel.port2]);

	return () => {
		document.removeEventListener('click', onClick, true);
		document.removeEventListener('auxclick', onAuxClick, true);
		document.removeEventListener('submit', onSubmit, true);
		channel.port1.close();
		revokeActive();
		entry = undefined;
		assetUrls = new Map();
	};
}
