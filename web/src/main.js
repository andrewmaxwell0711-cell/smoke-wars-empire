// Entry point bundled to app/src/main/assets/game.js.
import { App } from './ui/app.js';

const app = new App(document.getElementById('app'));
// Exposed for the Android back button (MainActivity calls SmokeWars.back()).
window.SmokeWars = { back: () => app.back(), version: () => document.documentElement.dataset.version };
window.addEventListener('error', (e) => console.error('SmokeWars error:', e.message));
app.start();
