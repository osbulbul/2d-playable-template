import { Howl, Howler } from "howler";
import type { SoundDefinition } from "./AudioManifest";

export class AudioManager{
	private readonly sounds = new Map<string, Howl>();

	private userMuted = false;
	private lifecycleMuted = false;
	private initialized = false;
	private destroyed = false;
	private unlocked = false;

	init(manifest: readonly SoundDefinition[]): void{
		if (this.initialized) throw new Error("AudioManager already initialized.");
		if (this.destroyed) throw new Error("Cannot initialize destroyed AudioManager");

		for (const definition of manifest) {
			if (this.sounds.has(definition.id)) throw new Error(`Duplicate ID: ${definition.id}`);

			const sound = new Howl({
				src: [definition.src],
				volume: definition.volume ?? 1,
				loop: definition.loop ?? false,
				preload: true,
				html5: false
			});

			this.sounds.set(definition.id, sound);
		}

		this.addUnlockListeners();
		this.applyMuteState();

		this.initialized = true;
	}

	play(id: string): number | null {
		if (this.destroyed) return null;

		const sound = this.sounds.get(id);
		if (!sound) {
			console.warn(`Unknown ID: ${id}`);
			return null;
		}

		return sound.play();
	}

	stop(id?: string): void{
		if (id) {
			this.sounds.get(id)?.stop();
			return;
		}

		for (const sound of this.sounds.values()) {
			sound.stop();
		}
	}

	setUserMuted(muted: boolean): void{
		this.userMuted = muted;
		this.applyMuteState();
	}

	setLifecycleMuted(muted: boolean): void{
		this.lifecycleMuted = muted;
		this.applyMuteState();
	}

	destroy(): void{
		if (this.destroyed) return;

		this.destroyed = true;
		this.removeUnlockListeners();

		for (const sound of this.sounds.values()) {
			sound.stop();
			sound.unload();
		}

		this.sounds.clear();
		this.initialized = false;
	}

	private readonly unlock = (): void => {
		if (this.unlocked || this.destroyed) return;

		this.unlocked = true;
		this.removeUnlockListeners();

		const context = Howler.ctx;
		if (context?.state === 'suspended') {
			void context.resume().catch((error: unknown) => {
				console.warn("Audio context couldn't resume:", error);
			});
		}
	}

	private addUnlockListeners(): void{
		window.addEventListener("pointerdown", this.unlock, {
			capture: true,
			once: true
		});

		window.addEventListener("touchend", this.unlock, {
			capture: true,
			once: true
		});

		window.addEventListener("keydown", this.unlock, {
			capture: true,
			once: true
		});
	}

	private removeUnlockListeners(): void{
		window.removeEventListener("pointerdown", this.unlock, true);
		window.removeEventListener("touchend", this.unlock, true);
		window.removeEventListener("keydown", this.unlock, true);
	}

	private applyMuteState(): void{
		Howler.mute(this.userMuted || this.lifecycleMuted);
	}
}
