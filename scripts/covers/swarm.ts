// Talks to SwarmUI's API, and watches Windows' memory while it works.
// SwarmUI only listens on Windows' own localhost, which WSL can't reach, so in WSL the
// requests go through Windows' curl.exe. Nothing is opened to the network.
import { execFile } from 'node:child_process';
import { config } from './config.ts';

const url = process.env.SWARM_URL ?? 'http://localhost:7801';
const wsl = process.env.WSL_DISTRO_NAME !== undefined;
const seconds = (n: number) => new Promise((done) => setTimeout(done, n * 1000));

function run(command: string, args: string[], input = ''): Promise<Buffer> {
	return new Promise((resolve, reject) => {
		// From a Windows folder: Windows programs complain about starting in a Linux one.
		const options = {
			cwd: wsl ? '/mnt/c' : undefined,
			encoding: 'buffer' as const,
			maxBuffer: 1 << 26
		};
		const child = execFile(command, args, options, (error, out) =>
			error ? reject(error) : resolve(out)
		);
		child.stdin?.end(input);
	});
}

const curl = (path: string, ...args: string[]) =>
	[
		wsl ? 'curl.exe' : 'curl',
		['-s', '-f', '-m', '600', ...args, `${url}/${path}`] as string[]
	] as const;

type Answer = { error?: string; [key: string]: unknown };

async function call(name: string, body: object): Promise<Answer> {
	const [command, args] = curl(`API/${name}`, '-H', 'Content-Type: application/json', '-d', '@-');
	let out: Buffer;
	try {
		out = await run(command, args, JSON.stringify(body));
	} catch {
		throw new Error(`SwarmUI didn't answer ${name} at ${url}. Is it running?`);
	}
	const answer: Answer = JSON.parse(out.toString());
	if (answer.error) throw new Error(`SwarmUI (${name}): ${answer.error}`);
	return answer;
}

// The memory Windows has promised to programs, in GB (Task Manager's "Committed").
// Only known from WSL on Windows: anywhere else there's no check.
export async function committed(): Promise<number | undefined> {
	if (!wsl) return undefined;
	const script =
		'$o = Get-CimInstance Win32_OperatingSystem; [int](($o.TotalVirtualMemorySize - $o.FreeVirtualMemory) / 1KB)';
	const out = await run('powershell.exe', ['-NoProfile', '-Command', script]);
	return Number(out.toString().trim()) / 1024;
}

// An image cancelled because of memory: the only failure worth trying again.
export class OutOfMemory extends Error {}

export class Swarm {
	#session = '';

	async connect() {
		this.#session = String((await call('GetNewSession', {})).session_id);
		// A missing model must stop us here: SwarmUI could use another one.
		const { files } = await call('ListModels', {
			session_id: this.#session,
			path: '',
			depth: 8,
			subtype: 'Stable-Diffusion'
		});
		const names = (files as { name: string }[]).map((file) => file.name);
		if (!names.includes(config.settings.model))
			throw new Error(`SwarmUI doesn't have ${config.settings.model}`);
	}

	// Cancels the image being made.
	async interrupt() {
		await call('InterruptAll', { session_id: this.#session, other_sessions: false });
	}

	// Unloads the models. The next image loads them again (about 100 s from a hard drive).
	async free() {
		await call('FreeBackendMemory', {
			session_id: this.#session,
			system_ram: true,
			backend: 'all'
		});
		await seconds(8);
	}

	// Frees the memory and checks that the model fits under the limit.
	async makeRoom() {
		await this.free();
		const { limit, model } = config.settings.memory;
		const now = await committed();
		if (now === undefined) return;
		console.log(`Memory: ${now.toFixed(1)} GB committed, about ${model} GB more for the model`);
		if (now + model > limit)
			throw new Error(`Not enough room under ${limit} GB: close some apps and try again`);
	}

	// Makes one image (a PNG). Checks the memory while it's made, and cancels above the limit.
	async image(prompt: string, seed: number, steps: number): Promise<Buffer> {
		const { model, cfg, width, height, memory } = config.settings;
		let done = false;
		let peak = 0;
		const request = call('GenerateText2Image', {
			session_id: this.#session,
			images: 1,
			model,
			prompt,
			seed,
			steps,
			cfgscale: cfg,
			aspectratio: 'Custom',
			width,
			height
		}).finally(() => (done = true));
		// Handled below, but it may fail while we wait for a memory check.
		request.catch(() => {});

		while (!done) {
			const now = await committed();
			if (now !== undefined) peak = Math.max(peak, now);
			if (peak > memory.limit) {
				await this.interrupt();
				await request.catch(() => {});
				await this.free();
				throw new OutOfMemory(
					`Cancelled: memory reached ${peak.toFixed(1)} GB (limit ${memory.limit})`
				);
			}
			await Promise.race([request.catch(() => {}), seconds(1)]);
		}
		const { images } = await request;
		const path = (images as string[] | undefined)?.[0];
		if (!path) throw new Error('SwarmUI made no image');
		const [command, args] = curl(path.split('/').map(encodeURIComponent).join('/'));
		console.log(`  memory peak ${peak.toFixed(1)} GB`);
		return run(command, args);
	}
}
