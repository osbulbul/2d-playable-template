import { appConfig } from "./AppConfig";
import { NetworkBridge } from "../core/lifecycle/NetworkBridge";
import { StandaloneAdapter } from "../core/lifecycle/StandaloneAdapter";
import { Application } from "pixi.js";
import { createDisplayLayers, type DisplayLayers } from "./DisplayLayers";
import { ViewportManager, type ViewportSnapshot } from "../core/layout/ViewportManager";
import { LayoutManager } from "../core/layout/LayoutManager";
import { SceneManager } from "../core/scenes/SceneManager";
import { AssetLoader } from "../core/assets/AssetLoader";
import { gameAssetBundle } from "../core/assets/AssetManifest";
import { AudioManager } from "../core/audio/AudioManager";
import { audioManifest } from "../core/audio/AudioManifest";
import { gsap } from "gsap";
import { LoadingScene } from "../scenes/LoadingScene";
import { GameScene } from "../scenes/GameScene";
import { EndcardScene } from "../scenes/EndcardScene";

export class PlayableApp {
	private readonly pixi = new Application();
	private readonly viewportManager = new ViewportManager();
	private readonly layoutManager = new LayoutManager(this.viewportManager.current);
	private readonly root: HTMLElement;
	private readonly assetLoader = new AssetLoader();
	private readonly audioManager = new AudioManager();
	private readonly networkBridge = new NetworkBridge(new StandaloneAdapter(appConfig.storeUrls));

	private layers: DisplayLayers | null = null;
	private sceneManager: SceneManager | null = null;
	private unsubscribeViewport: (() => void) | null = null;
	private pixiInitialized = false;
	private initialized = false;
	private destroyed = false;
	private visibilityPaused = document.hidden;
	private externallyPaused = false;
	private paused = false;
	private ending = false;

	constructor(root: HTMLElement) {
		this.root = root;
	}

	async init(): Promise<void>{
		if (this.initialized) throw new Error("Playable already initialized.");
		if (this.destroyed) throw new Error("Cannot initialize destroyed playable.");

		this.networkBridge.init({
			pause: () => this.pause(),
			resume: () => this.resume(),
		});

		/* Create pixi app */
		const viewport = this.viewportManager.current;
		await this.pixi.init({
			width: viewport.width,
			height: viewport.height,
			resolution: viewport.resolution,
			autoDensity: true,
			antialias: true,
			background: '#111827',
		});
		this.pixiInitialized = true;

		if (this.destroyed) {
			this.pixi.destroy();
			this.pixiInitialized = false;
			return;
		}

		this.root.appendChild(this.pixi.canvas);
		this.layers = createDisplayLayers(this.pixi.stage);
		this.sceneManager = new SceneManager();

		const loadingScene = new LoadingScene(this.layers);
		await this.sceneManager.change(loadingScene, this.layoutManager.current);

		await this.assetLoader.loadBundle(gameAssetBundle, (progress) => {
    		loadingScene.setProgress(progress);
  		});

		if (this.destroyed) return;

		this.audioManager.init(audioManifest);
		this.sceneManager.change(new GameScene(this.layers, {
		 	onFirstInteraction: () => this.start(),
			onCta: () => this.openStore(),
	  		onComplete: () => this.showEndCard()
		}), this.layoutManager.current);

		this.unsubscribeViewport = this.viewportManager.subscribe(this.applyViewport);

		document.addEventListener("visibilitychange", this.handleVisibilityChange);
		this.visibilityPaused = document.hidden;
		this.applyPauseState();

		this.initialized = true;
		this.networkBridge.ready();
	}

	destroy(): void{
		if (this.destroyed) return;

		this.destroyed = true;
		document.removeEventListener("visibilitychange", this.handleVisibilityChange);

		this.unsubscribeViewport?.();
		this.unsubscribeViewport = null;
		this.viewportManager.destroy();

		this.sceneManager?.destroy();
		this.sceneManager = null;
		gsap.globalTimeline.paused(false);

		this.networkBridge.destroy();
		this.audioManager.destroy();

		this.assetLoader.destroy().catch((error: unknown) => console.error("Failed to unload playable assets:", error));

		if (this.pixiInitialized) {
			this.pixi.destroy({ removeView: true }, { children: true });
			this.pixiInitialized = false;
		}

		this.layers = null;
		this.initialized = false;
	}

	private readonly applyViewport = (viewport: ViewportSnapshot): void => {
		if (this.destroyed || !this.pixiInitialized) return;
		if (this.pixi.renderer.resolution !== viewport.resolution) {
			this.pixi.renderer.resolution = viewport.resolution;
		}

		this.pixi.renderer.resize(viewport.width, viewport.height);

		const layout = this.layoutManager.update(viewport);
		this.sceneManager?.resize(layout);
	};

	private readonly handleVisibilityChange = (): void => {
		this.visibilityPaused = document.hidden;
		this.applyPauseState();
	}

	private applyPauseState(): void{
		if (this.destroyed || !this.pixiInitialized) return;

		const shouldPause = this.visibilityPaused || this.externallyPaused;
		if (shouldPause === this.paused) return;

		this.paused = shouldPause;

		this.audioManager.setLifecycleMuted(shouldPause);
		gsap.globalTimeline.paused(shouldPause);

		if (shouldPause) this.pixi.ticker.stop();
		else this.pixi.ticker.start();
	}

	pause(): void{
		if (this.destroyed) return;
		this.externallyPaused = true;
		this.applyPauseState();
	}

	resume(): void{
		if (this.destroyed) return;
		this.externallyPaused = false;
		this.applyPauseState();
	}

	start(): void {
  		this.networkBridge.start();
	}

	complete(): void {
  		this.networkBridge.complete();
	}

	openStore(): void {
  		this.networkBridge.openStore();
	}

	private showEndCard(): void {
  		if (this.destroyed ||this.ending ||!this.layers ||!this.sceneManager) return;

    	this.ending = true;
     	this.complete();

		void this.sceneManager.change(new EndcardScene(this.layers, {
			onCta: () => { this.openStore(); },
		}), this.layoutManager.current).catch((error: unknown) => {
      		console.error("Failed to show the end card:", error);
        	this.ending = false;
    	});
	}
}
