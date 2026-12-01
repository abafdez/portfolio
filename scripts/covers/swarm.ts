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

// In GB: the memory Windows has promised to programs (Task Manager's "Committed"), and
// the most we let it reach. That's a margin below what Windows can promise now (RAM plus
// pagefile), read each time, so it follows the pagefile's size: near that point, any
// program can fail. Only known from WSL on Windows: anywhere else there's no check.
export async function readMemory(): Promise<{ used: number; limit: number } | undefined> {
	if (!wsl) return undefined;
	const script =
		'$o = Get-CimInstance Win32_OperatingSystem; [int](($o.TotalVirtualMemorySize - $o.FreeVirtualMemory) / 1KB); [int]($o.TotalVirtualMemorySize / 1KB)';
	const out = await run('powershell.exe', ['-NoProfile', '-Command', script]);
	const [used, total] = out
		.toString()
		.trim()
		.split(/\s+/)
		.map((mb) => Number(mb) / 1024);
	// A reading we can't understand must not turn the check off.
	if (!(used > 0 && total > used)) throw new Error(`Couldn't read Windows' memory: ${out}`);
	return { used, limit: total - config.settings.memory.margin };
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
		const now = await readMemory();
		if (!now) return;
		const { used, limit } = now;
		console.error(
			`Memory: ${used.toFixed(1)} GB committed, about ${model} GB more for the model, limit ${limit.toFixed(1)} GB`
		);
		if (used + model > limit) {
			throw new Error(
				`Not enough room: get it below ${(limit - model).toFixed(1)} GB (close some apps) and try again`
			);
		}
	}

	// Waits for a request, checking the memory meanwhile. Above the limit, cancels it.
	async #watch<T>(request: Promise<T>, cancel: () => Promise<unknown>) {
		let done = false;
		let peak = 0;
		const ended = request.then(
			() => void (done = true),
			() => void (done = true)
		);
		while (!done) {
			const now = await readMemory().catch(async (error) => {
				// Nothing would be checking it any more.
				await cancel();
				throw error;
			});
			if (now) peak = Math.max(peak, now.used);
			if (now && now.used > now.limit) {
				await cancel();
				await ended;
				await this.free();
				throw new OutOfMemory(
					`Cancelled: memory reached ${peak.toFixed(1)} GB (limit ${now.limit.toFixed(1)} GB)`
				);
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
		const now = await readMemory();
		// Krea may still be loaded.
		if (now && now.used + memory.encoder > now.limit) await this.makeRoom(memory.encoder);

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
	// start: the picture to start from (layout.ts), or none.
	async image(
		prompt: string,
		seed: number,
		steps: number,
		start?: { image: Buffer; creativity: number }
	): Promise<Buffer> {
		const { model, cfg, width, height } = config.settings;
		const from = start && {
			initimage: `data:image/png;base64,${start.image.toString('base64')}`,
			initimagecreativity: start.creativity
		};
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
			height,
			...from
		});
		const { answer, peak } = await this.#watch(request, () => this.interrupt());
		const path = (answer.images as string[] | undefined)?.[0];
		if (!path) throw new Error('SwarmUI made no image');
		const [command, args] = curl(path.split('/').map(encodeURIComponent).join('/'));
		console.log(`  memory peak ${peak.toFixed(1)} GB`);
		return run(command, args);
	}
}
