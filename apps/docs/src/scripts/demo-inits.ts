// @ts-nocheck: ported from the old docs SPA, plain DOM code.
/**
 * Wiring for demos that need script: open buttons for overlays, fake remote
 * search, and so on. Keyed by the `init` name in docs-demos.js. Each runs once
 * the demo's components are defined.
 */
type Init = (container: HTMLElement) => void;

export const demoInits: Record<string, Init> = {
  form(container: any) {
    const form = container.querySelector('#docsForm');
    const toast = container.querySelector('#docsFormToast');
    form?.addEventListener('vk-submit', () => {
      toast?.show('Form submitted', { variant: 'success' });
    });
  },
  // Stands in for the server: the components only emit events.
  subscribe(container: any) {
    container.querySelectorAll('vk-subscribe').forEach((form) => {
      form.addEventListener('vk-submit', () => {
        form.status = 'pending';
        window.setTimeout(() => { form.status = 'sent'; }, 700);
      });
    });
  },
  commentForm(container: any) {
    container.querySelectorAll('vk-comment-form').forEach((form) => {
      if (form.mode === 'edit') form.value = 'The maintenance part is where I am not convinced.';
      if (form.step === 'code') form.value = 'What happens when a second person starts using the tool?';
      const answer = (then) => {
        form.pending = true;
        window.setTimeout(() => { form.pending = false; then(); }, 700);
      };
      form.addEventListener('vk-submit', () => answer(() => {
        if (form.mode === 'new' && !form.author) form.step = 'code';
        else if (form.mode === 'new') form.reset();
      }));
      form.addEventListener('vk-code', (e) => answer(() => {
        if (e.detail.code === '000000') form.errors = { code: 'That code is not right. Check the email and type it again.' };
        else form.reset();
      }));
      form.addEventListener('vk-provider', () => answer(() => form.reset()));
    });
  },
  // Stands in for a program that writes as it goes.
  output(container: any) {
    container.querySelectorAll('vk-output').forEach((out) => {
      const steps = ['$ npm run build\n', '\x1b[36mvite\x1b[0m building for production\n', ...[20, 45, 70, 100].map((n) => `\rtransforming ${n}%`), '\n', ...Array.from({ length: 12 }, (_, i) => `dist/part-${i + 1}.js  \x1b[1m${(i + 3) * 7} kB\x1b[0m\n`), '\x1b[33mwarning\x1b[0m one part is larger than 60 kB\n', '\x1b[32mbuilt in 1.2 s\x1b[0m\n'];
      const next = () => {
        if (!steps.length || !out.isConnected) return;
        out.write(steps.shift());
        window.setTimeout(next, 180);
      };
      next();
    });
  },
  toast(container: any) {
    const toast = container.querySelector('#docsToast');
    if (!toast) return;
    window.docsToast = toast;
    container.querySelectorAll('.docs-toast-trigger').forEach((btn) => {
      btn.addEventListener('click', () => {
        toast.show(`${btn.dataset.variant} toast`, { variant: btn.dataset.variant });
      });
    });
  },
  modal(container: any) {
    const open = container.querySelector('#docsModalOpen');
    const modal = container.querySelector('#docsModal');
    const close = container.querySelector('#docsModalClose');
    open?.addEventListener('click', () => { if (modal) modal.open = true; });
    close?.addEventListener('click', () => { if (modal) modal.open = false; });
  },
  confirm(container: any) {
    container.querySelectorAll('vk-confirm').forEach((dlg) => {
      const pane = dlg.closest('.docs-demo-pane') || container;
      const open = pane.querySelector('vk-button');
      const status = pane.querySelector('[id$="ConfirmStatus"]');
      open?.addEventListener('click', () => { dlg.open = true; });
      dlg.addEventListener('vk-confirm', () => {
        if (status) status.textContent = 'Confirmed';
      });
      dlg.addEventListener('vk-cancel', () => {
        if (status) status.textContent = 'Cancelled';
      });
    });
  },
  formDialog(container: any) {
    const open = container.querySelector('#docsFormDialogOpen');
    const dlg = container.querySelector('#docsFormDialog');
    const status = container.querySelector('#docsFormDialogStatus');
    open?.addEventListener('click', () => { if (dlg) dlg.open = true; });
    dlg?.addEventListener('vk-submit', (e) => {
      if (status) status.textContent = `Saved: ${e.detail.data?.name ?? 'OK'}`;
      dlg.submitting = true;
      window.setTimeout(() => {
        dlg.submitting = false;
        dlg.open = false;
      }, 700);
    });
    dlg?.addEventListener('vk-cancel', () => {
      if (status) status.textContent = 'Cancelled';
    });
  },
  lightbox(container: any) {
    const open = container.querySelector('#docsLightboxOpen');
    const lb = container.querySelector('#docsLightbox');
    open?.addEventListener('click', () => { if (lb) lb.open = true; });
  },
  commandPalette(container: any) {
    [
      { open: '#docsPaletteOpen', palette: '#docsPalette', status: '#docsPaletteStatus' },
      { open: '#docsCmdOpen', palette: '#docsCmdPalette', status: '#docsCmdStatus' },
    ].forEach(({ open, palette, status }) => {
      const openBtn = container.querySelector(open);
      const el = container.querySelector(palette);
      const statusEl = container.querySelector(status);
      if (!el) return;
      if (el.hasAttribute('open')) requestAnimationFrame(() => { el.open = false; });
      openBtn?.addEventListener('click', () => { el.open = true; });
      el.addEventListener('vk-select', (e) => {
        if (statusEl) {
          statusEl.textContent = `Selected: ${e.detail.item?.label ?? e.detail.value}`;
        }
      });
    });
  },
  combobox(container: any) {
    const inlineRemote = container.querySelector('#docsComboboxInlineRemote');
    if (inlineRemote) {
      const all = JSON.parse(inlineRemote.getAttribute('options') || '[]');
      inlineRemote.addEventListener('vk-search', (e) => {
        const q = e.detail.value.trim().toLowerCase();
        inlineRemote.setAttribute('loading', '');
        window.setTimeout(() => {
          inlineRemote.setAttribute('options', JSON.stringify(all.filter((o) => `${o.meta} ${o.label}`.toLowerCase().includes(q))));
          inlineRemote.removeAttribute('loading');
        }, 300);
      });
    }
    const remote = container.querySelector('#docsComboboxRemote');
    if (!remote) return;
    const status = container.querySelector('#docsComboboxRemoteStatus');
    const users = [
      { value: 'alex', label: 'Alex Morgan', hint: 'Engineering', initials: 'AM' },
      { value: 'jordan', label: 'Jordan Lee', hint: 'Design', initials: 'JL' },
      { value: 'sam', label: 'Sam Rivera', hint: 'Product', initials: 'SR' },
      { value: 'taylor', label: 'Taylor Kim', hint: 'Marketing', initials: 'TK' },
      { value: 'riley', label: 'Riley Chen', hint: 'Support', initials: 'RC' },
      { value: 'ada', label: 'Ada Lovelace', hint: 'Engineering', initials: 'AL' },
      { value: 'grace', label: 'Grace Hopper', hint: 'Research', initials: 'GH' },
    ];
    remote.addEventListener('vk-search', (e) => {
      const q = e.detail.value.trim().toLowerCase();
      if (q.length < 2) {
        remote.setAttribute('options', '[]');
        remote.removeAttribute('loading');
        if (status) status.textContent = 'Type at least 2 characters to search remotely.';
        return;
      }
      remote.setAttribute('loading', '');
      if (status) status.textContent = 'Searching…';
      window.setTimeout(() => {
        const results = users.filter((u) =>
          u.label.toLowerCase().includes(q) || u.hint.toLowerCase().includes(q),
        );
        remote.setAttribute('options', JSON.stringify(results));
        remote.removeAttribute('loading');
        if (status) status.textContent = results.length
          ? `${results.length} result${results.length === 1 ? '' : 's'}`
          : 'No matches';
      }, 450);
    });
    remote.addEventListener('vk-change', (e) => {
      if (status && e.detail.option) status.textContent = `Selected ${e.detail.option.label}`;
    });
  },
  drawer(container: any) {
    [
      ['#docsDrawerOpen', '#docsDrawer'],
      ['#docsDrawerLeftOpen', '#docsDrawerLeft'],
    ].forEach(([btnSel, drawerSel]) => {
      container.querySelector(btnSel)?.addEventListener('click', () => {
        const drawer = container.querySelector(drawerSel);
        if (drawer) drawer.open = true;
      });
    });
  },
  resizeHandle(container: any) {
    const bindHorizontal = () => {
      const root = container.querySelector('#docsResizeDemo');
      const panel = container.querySelector('#docsResizeLeft');
      const handle = container.querySelector('#docsResizeHandle');
      if (!root || !panel || !handle) return;
      handle.addEventListener('vk-resize', (e) => {
        const delta = e.detail?.delta ?? 0;
        const max = root.clientWidth * 0.75;
        const next = Math.min(max, Math.max(80, panel.offsetWidth + delta));
        panel.style.width = `${next}px`;
      });
    };
    const bindVertical = () => {
      const root = container.querySelector('#docsResizeVertDemo');
      const panel = container.querySelector('#docsResizeTop');
      const handle = container.querySelector('#docsResizeVertHandle');
      if (!root || !panel || !handle) return;
      handle.addEventListener('vk-resize', (e) => {
        const delta = e.detail?.delta ?? 0;
        const max = root.clientHeight * 0.75;
        const next = Math.min(max, Math.max(48, panel.offsetHeight + delta));
        panel.style.height = `${next}px`;
      });
    };
    bindHorizontal();
    bindVertical();
  },
  popover(container: any) {
    const target = container.querySelector('#docsPopoverTarget');
    if (target) {
      for (const side of ['Top', 'Bottom', 'Left', 'Right']) {
        const pop = container.querySelector(`#docsPopover${side}`);
        if (!pop) continue;
        pop.removeAttribute('anchor-offset-x');
        pop.removeAttribute('anchor-offset-y');
        pop.removeAttribute('anchor-x');
        pop.removeAttribute('anchor-y');
        pop.removeAttribute('anchor-rect');
        pop.anchorElement = target;
        pop.placement = side.toLowerCase();
        pop.open = true;
      }
    }

    const map = container.querySelector('#docsPopoverMap');
    const pop = container.querySelector('#docsPopoverAnchor');
    if (!map || !pop) return;
    map.addEventListener('click', (e) => {
      const rect = map.getBoundingClientRect();
      pop.removeAttribute('anchor-x');
      pop.removeAttribute('anchor-y');
      pop.removeAttribute('anchor-rect');
      pop.anchorElement = map;
      pop.setAttribute('anchor-offset-x', String(e.clientX - rect.left));
      pop.setAttribute('anchor-offset-y', String(e.clientY - rect.top));
      pop.open = true;
      pop.emit('vk-open');
    });
    container.querySelector('#docsPopoverCancel')?.addEventListener('click', () => {
      pop.open = false;
      pop.emit('vk-close');
    });
  },
  chat(container: any) {
    container.querySelectorAll('vk-chat-history').forEach((chat) => {
      chat.addEventListener('vk-send', (e) => {
        const bubble = document.createElement('vk-chat-bubble');
        bubble.setAttribute('side', 'right');
        bubble.setAttribute('time', new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        bubble.textContent = e.detail.text;
        chat.appendChild(bubble);
        chat.scrollToBottom?.();
      });
    });
  },
};
