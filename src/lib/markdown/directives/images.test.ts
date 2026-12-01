import { expect, test } from 'vitest';
import { pick, swap } from './images.ts';

test('pick puts an image in the chosen slot and leaves the other alone', () => {
	expect(pick({ a: 0, b: 1 }, 'a', 3)).toEqual({ a: 3, b: 1 });
	expect(pick({ a: 0, b: 1 }, 'b', 3)).toEqual({ a: 0, b: 3 });
});

test('picking the image in the other slot swaps them', () => {
	expect(pick({ a: 0, b: 1 }, 'a', 1)).toEqual({ a: 1, b: 0 });
});

test('picking the image already there changes nothing', () => {
	expect(pick({ a: 0, b: 1 }, 'a', 0)).toEqual({ a: 0, b: 1 });
});

test('swap', () => {
	expect(swap({ a: 2, b: 5 })).toEqual({ a: 5, b: 2 });
});
