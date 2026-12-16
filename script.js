// Tabs
const tabs = Array.from(document.querySelectorAll('[role="tab"]'));

function selectTab(selected) {
  tabs.forEach(tab => {
    const active = tab === selected;
    tab.setAttribute('aria-selected', active);
    tab.tabIndex = active ? 0 : -1;
    document.getElementById(tab.getAttribute('aria-controls')).hidden = !active;
  });
}

tabs.forEach((tab, i) => {
  tab.addEventListener('click', () => selectTab(tab));
  tab.addEventListener('keydown', e => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const step = e.key === 'ArrowRight' ? 1 : -1;
    const next = tabs[(i + step + tabs.length) % tabs.length];
    selectTab(next);
    next.focus();
  });
});

// Waitlist validation
const form = document.getElementById('form');
const success = document.getElementById('success');

const rules = {
  name: v => /^[\p{L}][\p{L} .'-]{2,}$/u.test(v) ? '' : 'Enter your name (at least 3 letters).',
  phone: v => /^(\+92|0)3\d{9}$/.test(v.replace(/[\s-]/g, '')) ? '' : 'Enter a valid mobile number, e.g. 03001234567.',
  email: v => v === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'Enter a valid email or leave it empty.',
  area: v => v.length >= 3 ? '' : 'Enter your area.'
};

function validate(id) {
  const input = document.getElementById(id);
  const message = rules[id](input.value.trim());
  document.getElementById(id + '-error').textContent = message;
  input.setAttribute('aria-invalid', message !== '');
  return message === '';
}

Object.keys(rules).forEach(id => {
  document.getElementById(id).addEventListener('input', () => {
    success.textContent = '';
    if (document.getElementById(id).getAttribute('aria-invalid') === 'true') validate(id);
  });
});

form.addEventListener('submit', e => {
  e.preventDefault();
  const results = Object.keys(rules).map(validate);
  if (results.includes(false)) {
    success.textContent = '';
    form.querySelector('[aria-invalid="true"]').focus();
    return;
  }
  const entry = Object.fromEntries(new FormData(form));
  try {
    const list = JSON.parse(localStorage.getItem('waitlist') || '[]');
    list.push(entry);
    localStorage.setItem('waitlist', JSON.stringify(list));
  } catch (error) {
    // Storage can be blocked; the demo still works without it.
  }
  success.textContent = `Thank you, ${entry.name.trim()}! You are on the demo waitlist.`;
  form.reset();
});
