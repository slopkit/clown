import { expect, it, vi } from 'vitest';

it('loads a second copy of the library without throwing', async () => {
  const first = await import('../communication/vk-comment-form.js');
  const defined = customElements.get('vk-comment-form');
  expect(defined).toBe(first.VkCommentForm);

  vi.resetModules();
  const second = await import('../communication/vk-comment-form.js');
  expect(second.VkCommentForm).not.toBe(first.VkCommentForm);
  expect(() => second.VkCommentForm.define()).not.toThrow();
  expect(customElements.get('vk-comment-form')).toBe(defined);
});
