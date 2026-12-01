// Our own directives as an mdsvex plugin bundle; their components are in directives/.
//   :kbd[Ctrl+B]                    keycaps (the text becomes the `keys` prop)
//   :::details[Summary](open=true)  a collapsible section, summary required
//   :::compare                      panels side by side, one per heading inside,
//                                   like the tabs and steps plugins split theirs
//   :::demo[Title]                  a window around a live demo
//   :::image-slider[Caption]        two images under one slider
//   :::image-picker[Caption](a=1, b=2)  choose A and B from several images, same slider
//   :::theme-demo[Caption]          a cover in every theme: cover, neon mask, detail mask
// Mistakes fail the build, naming the file and line, like the parse plugins (plugins.ts).
import type { Bundle, DirectiveContext, NodeView } from 'mdsvex/compile';
import type { BlockImage } from './directives/images.ts';

const where = (node: NodeView, ctx: DirectiveContext) =>
	`${ctx.filename}:${node.position?.start.line ?? '?'}`;

// The images written inside a block, as plain markdown: ![alt](./a.avif "Label"), on
// lines of their own or with blank lines between (those are figures by now, see
// plugins.ts). They're taken out: the component draws them, not mdsvex, so their files
// go in the plugin data for the page to load, like the blocks' (media.ts).
function takeImages(node: NodeView, ctx: DirectiveContext, name: string): BlockImage[] {
	const fail = (problem: string): never => {
		throw new Error(`${where(node, ctx)}: :::${name} ${problem}`);
	};
	const images: BlockImage[] = [];
	const add = (image: NodeView, label: unknown) => {
		const src = String(image.attrs.src);
		if (typeof label !== 'string' || !label.trim())
			fail(`needs a label for each image: ![What it shows](${src} "Label")`);
		images.push({ src, alt: image.text_content, label: String(label) });
		ctx.add('files', src);
	};

	const taken: NodeView[] = [];
	for (let child = node.first_child; child; child = child.next) {
		if (child.type === 'directive_label') continue;
		taken.push(child);
		if (child.type === 'html' && child.attrs.tag === 'figure') {
			add(child.first_child!, child.last_child!.text_content);
		} else if (child.type === 'paragraph') {
			for (let inline = child.first_child; inline; inline = inline.next) {
				if (inline.type === 'image') add(inline, inline.attrs.title);
				else if (inline.type !== 'soft_break' && inline.text_content.trim())
					fail('holds images only: put the text before or after it');
			}
		} else if (child.text_content?.trim()) {
			fail('holds images only: put the text before or after it');
		}
	}
	for (const child of taken) child.remove();
	return images;
}

export const directivesPlugin: Bundle = {
	name: 'site-directives',
	module: '/src/lib/markdown/directives/index.ts',
	directives: {
		kbd: {
			// Props are strings, and the component needs the text to split it into keys.
			parse: (node) => () => {
				node.attrs.args = { ...node.attrs.args, keys: node.text_content };
			}
		},
		details: {
			parse: (node, ctx) => () => {
				if (node.first_child?.type !== 'directive_label')
					throw new Error(`${where(node, ctx)}: :::details needs a summary: :::details[Show it]`);
			}
		},
		compare: {
			parse: (node, ctx) => () => {
				if ((ctx.state.sides ?? 0) < 2)
					throw new Error(
						`${where(node, ctx)}: :::compare needs two headings or more inside, one per side`
					);
			},
			children: {
				// Each heading of the first heading's depth starts a side, labelled by it.
				heading(node, ctx) {
					const state = ctx.state;
					state.level ??= node.depth;
					if (node.depth !== state.level) return;
					state.side?.close();
					state.side = node.wrap_from('directive_container', { name: 'compare-side' });
					node.wrap_from('directive_label').close();
					state.sides = (state.sides ?? 0) + 1;
				},
				'*'(node, ctx) {
					if (ctx.state.level === undefined)
						throw new Error(
							`${where(node, ctx)}: a :::compare starts with a heading (## Before), one per side`
						);
				}
			}
		},
		'compare-side': {},
		// A window around a live demo (a ```svelte run block inside).
		demo: {},
		'image-slider': {
			parse: (node, ctx) => () => {
				const images = takeImages(node, ctx, 'image-slider');
				if (images.length !== 2)
					throw new Error(
						`${where(node, ctx)}: :::image-slider needs exactly two images, A then B (it has ${images.length})`
					);
				node.attrs.args = { images: JSON.stringify(images) };
			}
		},
		'theme-demo': {
			parse: (node, ctx) => () => {
				const images = takeImages(node, ctx, 'theme-demo');
				if (images.length !== 3)
					throw new Error(
						`${where(node, ctx)}: :::theme-demo needs three images: the cover, the neon mask and the detail mask (it has ${images.length})`
					);
				node.attrs.args = { images: JSON.stringify(images) };
			}
		},
		'image-picker': {
			parse: (node, ctx) => () => {
				const images = takeImages(node, ctx, 'image-picker');
				if (images.length < 3)
					throw new Error(
						`${where(node, ctx)}: :::image-picker needs three images or more (for two, use :::image-slider)`
					);
				const { a = '1', b = '2' } = node.attrs.args ?? {};
				const valid = (value: string) => /^[1-9]\d*$/.test(value) && Number(value) <= images.length;
				if (!valid(a) || !valid(b) || a === b)
					throw new Error(
						`${where(node, ctx)}: :::image-picker's a and b are two different images, from 1 to ${images.length}`
					);
				node.attrs.args = { images: JSON.stringify(images), a, b };
			}
		}
	}
};
