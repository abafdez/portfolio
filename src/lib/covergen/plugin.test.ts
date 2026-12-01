import { expect, test } from 'vitest';
import { allowed } from './plugin.ts';

const here = '127.0.0.1';
const host = 'localhost:5173';
const post = {
	method: 'POST',
	headers: { host, origin: 'http://localhost:5173', 'content-type': 'application/json' }
};

test('answers this computer, and changes things only for its own page', () => {
	expect(allowed({ method: 'GET', headers: { host } }, here)).toBe(true);
	expect(allowed(post, here)).toBe(true);
	expect(allowed(post, '::1')).toBe(true);
});

test.each([
	['another computer', post, '192.0.2.7'],
	['an unknown address', post, undefined],
	['another name for this computer', { method: 'GET', headers: { host: 'evil.example' } }, here],
	[
		'a name that starts like a local one',
		{ method: 'GET', headers: { host: 'localhost.evil.example:5173' } },
		here
	],
	['another site', { ...post, headers: { ...post.headers, origin: 'https://evil.example' } }, here],
	[
		'another port',
		{ ...post, headers: { ...post.headers, origin: 'http://localhost:3000' } },
		here
	],
	['a sandboxed frame', { ...post, headers: { ...post.headers, origin: 'null' } }, here],
	['no origin', { ...post, headers: { host, 'content-type': 'application/json' } }, here],
	['a form', { ...post, headers: { ...post.headers, 'content-type': 'text/plain' } }, here],
	['another method', { ...post, method: 'DELETE' }, here]
])('refuses %s', (_, request, address) => {
	expect(allowed(request, address)).toBe(false);
});
