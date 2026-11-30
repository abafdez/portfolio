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

// SwarmUI passes these requests on to its ComfyUI.
const comfy = 'ComfyBackendDirect/';

async function call(name: string, body: object): Promise<Answer> {
	const [command, args] = curl(name, '-H', 'Content-Type: application/json', '-d', '@-');
	let out: Buffer;
	try {
		out = await run(command, args, JSON.stringify(body));
	} catch {
		throw new Error(`SwarmUI didn't answer ${name} at ${url}. Is it running?`);
	}
	const answer: Answer = JSON.parse(out.toString());
	if (answer.error) throw new Error(`SwarmUI (${name}): ${JSON.stringify(answer.error)}`);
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
		this.#session = String((await call('API/GetNewSession', {})).session_id);
		// A missing model must stop us here: SwarmUI could use another one.
		const { files } = await call('API/ListModels', {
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
		await call('API/InterruptAll', { session_id: this.#session, other_sessions: false });
	}

	// Unloads the models. The next image loads them again (about 100 s from a hard drive).
	async free() {
		await call('API/FreeBackendMemory', {
			session_id: this.#session,
			system_ram: true,
			backend: 'all'
		});
		await seconds(8);
	}

	// Frees the memory and checks that a model (Krea, unless it says) fits under the limit.
	async makeRoom(model = config.settings.memory.model) {
		await this.free();
		const { limit } = config.settings.memory;
		const now = await committed();
		if (now === undefined) return;
		console.error(`Memory: ${now.toFixed(1)} GB committed, about ${model} GB more for the model`);
		if (now + model > limit)
			throw new Error(`Not enough room under ${limit} GB: close some apps and try again`);
	}

	// Waits for a request, checking the memory meanwhile. Above the limit, cancels it.
	async #watch<T>(request: Promise<T>, cancel: () => Promise<unknown>) {
		const { limit } = config.settings.memory;
		let done = false;
		let peak = 0;
		const ended = request.then(
			() => void (done = true),
			() => void (done = true)
		);
		while (!done) {
			const now = await committed();
			if (now !== undefined) peak = Math.max(peak, now);
			if (peak > limit) {
				await cancel();
				await ended;
				await this.free();
				throw new OutOfMemory(`Cancelled: memory reached ${peak.toFixed(1)} GB (limit ${limit})`);
			}
			await Promise.race([ended, seconds(1)]);
		}
		return { answer: await request, peak };
	}

	// Asks the text encoder about an image (a small JPEG). It's a ComfyUI workflow: SwarmUI
	// has nothing for this, but passes requests on to its ComfyUI. With no sampling, the
	// same question gets the same answer.
	async describe(image: Buffer, prompt: string): Promise<string> {
		const { encoder, memory } = config.settings;
		const now = await committed();
		// Krea may still be loaded.
		if (now !== undefined && now + memory.encoder > memory.limit)
			await this.makeRoom(memory.encoder);

		const workflow = {
			clip: { class_type: 'CLIPLoader', inputs: { clip_name: encoder, type: 'krea2' } },
			image: {
				class_type: 'SwarmLoadImageB64',
				inputs: { image_base64: image.toString('base64') }
			},
			write: {
				class_type: 'TextGenerateV2',
				inputs: {
					clip: ['clip', 0],
					'images.image1': ['image', 0],
					prompt,
					max_length: 400,
					sampling_mode: 'off'
				}
			},
			show: { class_type: 'PreviewAny', inputs: { source: ['write', 0] } }
		};
		const { prompt_id: id } = await call(`${comfy}prompt`, { prompt: workflow });
		if (typeof id !== 'string') throw new Error("ComfyUI didn't accept the workflow");

		const { answer } = await this.#watch(this.#result(id), () =>
			run(...curl(`${comfy}interrupt`, '-X', 'POST'))
		);
		return answer;
	}

	// A workflow's text, once ComfyUI has finished it. It gives up after five minutes.
	async #result(id: string): Promise<string> {
		for (let i = 0; i < 300; i++) {
			const history = JSON.parse((await run(...curl(`${comfy}history/${id}`))).toString());
			const { status, outputs } = history[id] ?? {};
			if (status?.status_str === 'error') throw new Error("ComfyUI couldn't write the text");
			if (status?.completed) return String(outputs?.show?.text?.[0] ?? '');
			await seconds(1);
		}
		throw new Error('ComfyUI took too long to write the text');
	}

	// Makes one image (a PNG). Checks the memory while it's made, and cancels above the limit.
	async image(prompt: string, seed: number, steps: number): Promise<Buffer> {
		const { model, cfg, width, height } = config.settings;
		const request = call('API/GenerateText2Image', {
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
		});
		const { answer, peak } = await this.#watch(request, () => this.interrupt());
		const path = (answer.images as string[] | undefined)?.[0];
		if (!path) throw new Error('SwarmUI made no image');
		const [command, args] = curl(path.split('/').map(encodeURIComponent).join('/'));
		console.log(`  memory peak ${peak.toFixed(1)} GB`);
		return run(command, args);
	}
}
