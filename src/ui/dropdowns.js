// Menus déroulants personnalisés : le <select> caché reste la source de la valeur.

// Retourne { sync } : met à jour le texte et l'état des boutons d'après les <select>.
export function initDropdowns(selector = '#p-osc select') {
	const all = [];
	document.querySelectorAll(selector).forEach((sel) => {
		const wrap = document.createElement('div');
		wrap.className = 'dd';
		sel.before(wrap);
		wrap.append(sel);
		const btn = document.createElement('button');
		btn.type = 'button';
		btn.className = 'ddb';
		btn.setAttribute('aria-haspopup', 'listbox');
		btn.setAttribute('aria-expanded', 'false');
		const lab = document.querySelector(`label[for="${sel.id}"]`);
		if (lab) btn.setAttribute('aria-label', lab.textContent);
		const list = document.createElement('ul');
		list.className = 'ddl';
		list.setAttribute('role', 'listbox');
		list.hidden = true;
		wrap.append(btn, list);
		let active = -1;

		function render() {
			list.innerHTML = [...sel.options]
				.map(
					(o, i) =>
						`<li role="option" data-i="${i}" aria-selected="${o.value === sel.value}"${i === active ? ' class="act"' : ''}>${o.textContent}</li>`
				)
				.join('');
		}
		function sync() {
			btn.textContent = sel.options[sel.selectedIndex]?.textContent || '';
			btn.disabled = sel.disabled;
			if (sel.disabled) close();
		}
		function open() {
			all.forEach((d) => d.close());
			active = sel.selectedIndex;
			render();
			list.hidden = false;
			wrap.classList.add('open');
			btn.setAttribute('aria-expanded', 'true');
			list.querySelector('[aria-selected=true]')?.scrollIntoView({ block: 'nearest' });
		}
		function close() {
			list.hidden = true;
			wrap.classList.remove('open');
			btn.setAttribute('aria-expanded', 'false');
		}
		function choose(i) {
			sel.selectedIndex = i;
			sel.dispatchEvent(new Event('change'));
			sync();
			close();
			btn.focus();
		}
		btn.addEventListener('click', () => (list.hidden ? open() : close()));
		list.addEventListener('click', (e) => {
			const li = e.target.closest('li');
			if (li) choose(Number(li.dataset.i));
		});
		btn.addEventListener('keydown', (e) => {
			if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
				e.preventDefault();
				e.stopPropagation();
				if (list.hidden) {
					open();
					return;
				}
				active = Math.max(
					0,
					Math.min(sel.options.length - 1, active + (e.key === 'ArrowDown' ? 1 : -1))
				);
				render();
				list.querySelector('.act')?.scrollIntoView({ block: 'nearest' });
			} else if ((e.key === 'Enter' || e.key === ' ') && !list.hidden) {
				e.preventDefault();
				e.stopPropagation();
				choose(active);
			} else if (e.key === 'Escape' && !list.hidden) {
				e.stopPropagation();
				close();
			}
		});
		all.push({ sync, close, wrap });
	});
	document.addEventListener('click', (e) =>
		all.forEach((d) => {
			if (!d.wrap.contains(e.target)) d.close();
		})
	);
	return { sync: () => all.forEach((d) => d.sync()) };
}
