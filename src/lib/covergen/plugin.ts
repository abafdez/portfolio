// Serves the cover picker at /covergen, in dev only (`apply: 'serve'`): the page and its
// API (server.ts). Nothing else imports it, so no build has it. Like /admin, it isn't a
// SvelteKit route: a route would be built.
//
// It can replace files and start a program, so it only answers this computer: the
// request has to come from here, for a local address (another site can point its own
// name at 127.0.0.1), and anything that changes something has to come from this page
// (another site can send a request here, but not with this Origin).
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Plugin } from 'vite';

const page = `<!doctype html>
<html lang="en" data-theme="dark">
	<head>
		<meta charset="utf-8" />
		<meta name="viewport" content="width=device-width, initial-scale=1" />
		<title>Cover picker</title>
	</head>
	<body>
		<script type="module" src="/src/lib/covergen/main.ts"></script>
	</body>
</html>`;

const localAddress = ['127.0.0.1', '::1', '::ffff:127.0.0.1'];
const localHost = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/;

// Whether to answer a request. A function of its own, for its tests.
export function allowed(
	{ method, headers }: Pick<IncomingMessage, 'method' | 'headers'>,
	address = ''
): boolean {
	if (!localAddress.includes(address) || !localHost.test(headers.host ?? '')) return false;
	if (method === 'GET') return true;
	return (
		method === 'POST' &&
		headers.origin === `http://${headers.host}` &&
		headers['content-type'] === 'application/json'
	);
}

async function readBody(req: IncomingMessage): Promise<Record<string, unknown>> {
	let text = '';
	for await (const chunk of req) {
		text += chunk;
		if (text.length > 100_000) throw new Error('Too long');
	}
	const body: unknown = JSON.parse(text || '{}');
	if (typeof body !== 'object' || body === null) throw new Error('Not an object');
	return body as Record<string, unknown>;
}

async function answer(req: IncomingMessage, res: ServerResponse, url: URL) {
	const send = (status: number, type: string, data: string | Buffer, cache = 'no-store') => {
		res.writeHead(status, { 'Content-Type': type, 'Cache-Control': cache });
		res.end(data);
	};
	const json = (status: number, data: unknown) =>
		send(status, 'application/json', JSON.stringify(data));

	if (!allowed(req, req.socket.remoteAddress)) return json(403, { error: 'Not allowed' });
	if (/^\/covergen\/?$/.test(url.pathname)) return send(200, 'text/html; charset=utf-8', page);

	// Loaded by the first request: a mistake in covers.yaml can't stop the dev server, and
	// tests and builds, which load this plugin too, don't load sharp for it.
	const server = await import('./server.ts');
	try {
		const path = decodeURIComponent(url.pathname.slice('/covergen/api'.length));
		if (req.method === 'GET') {
			if (path === '/overview') return json(200, server.overview());
			const picture = await server.picture(path);
			if (!picture) return json(404, { error: 'Not found' });
			// The address has a version, so the browser can keep it.
			return send(200, picture.type, picture.data, 'private, max-age=86400');
		}
		const name = path.slice(1);
		if (!Object.hasOwn(server.actions, name)) return json(404, { error: 'Not found' });
		const result = await server.actions[name](await readBody(req));
		json(200, result ?? server.overview());
	} catch (error) {
		const message = error instanceof Error ? error.message : String(error);
		json(error instanceof server.BadRequest ? 400 : 500, { error: message });
	}
}

export function covergen(): Plugin {
	return {
		name: 'covergen',
		apply: 'serve',
		// Drafts come and go while they're made: nothing on the site needs to know.
		config: () => ({ server: { watch: { ignored: ['**/.covers/**'] } } }),
		configureServer(server) {
			server.middlewares.use((req, res, next) => {
				const url = new URL(req.url ?? '/', 'http://localhost');
				if (!/^\/covergen(\/|$)/.test(url.pathname)) return next();
				answer(req, res, url).catch(next);
			});
		}
	};
}
