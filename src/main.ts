import './style.css'
import { PlayableApp } from './app/PlayableApp';

async function bootstrap(): Promise<void>{
	const root = document.querySelector<HTMLDivElement>("#app");
	if (!root) throw new Error('Application root was not found.');

	const playable = new PlayableApp(root);
	await playable.init();
}

bootstrap().catch((error: unknown) => {
	console.error("Failed to start playable:", error);
});
