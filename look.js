// Runs before the first paint so the page never flashes in the wrong look.
try { const s = JSON.parse(localStorage.getItem('gita') || '{}'); if (s.look && s.look !== 'auto') document.documentElement.dataset.look = s.look; if (s.tint) ['--deep', '--light'].forEach((k, i) => document.documentElement.style.setProperty(k, s.tint[i])); } catch {}
