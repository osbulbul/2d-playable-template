import { Graphics } from "pixi.js";
import { AnimationScope } from "../core/animation/AnimationScope";
import type { DisplayLayers } from "../app/DisplayLayers";
import type { LayoutSnapshot } from "../core/layout/LayoutTypes";
import type { Scene } from "../core/scenes/Scene";
import { CtaButton } from "../ui/CtaButton";

interface MotionState{
	progress: number;
}

export interface GameSceneOptions {
	readonly onFirstInteraction: () => void;
	readonly onCta: () => void;
	readonly onComplete: () => void;
}

export class GameScene implements Scene{
	private marker: Graphics | null = null;
	private markerRing: Graphics | null = null;
	private layout: LayoutSnapshot | null = null;
	private animations: AnimationScope | null = null;
	private readonly layers: DisplayLayers;
	private readonly options: GameSceneOptions;
	private ctaButton: CtaButton | null = null;

	private readonly motion: MotionState = {
		progress: 0
	}

	constructor(layers: DisplayLayers, options: GameSceneOptions) {
		this.layers = layers;
		this.options = options;
	}

	enter(): void{
		if (this.marker || this.markerRing) throw new Error("GameScene has already been entered.");

		this.marker = new Graphics().circle(0, 0, 60).fill({ color: "#fbbf24" });
		this.marker.eventMode = "static";
		this.marker.cursor = "pointer";
		this.marker.on("pointertap", this.handleMarkerTap);

		this.markerRing = new Graphics().circle(0, 0, 78).stroke({
			color: "#ffffff",
			width: 8,
			alpha: 0.65,
		});

		this.ctaButton = new CtaButton("INSTALL NOW", () => {
			this.options.onFirstInteraction();
			this.options.onCta();
		});

		this.layers.world.addChild(this.marker);
		this.layers.effects.addChild(this.markerRing);
		this.layers.ui.addChild(this.ctaButton);

		this.animations = new AnimationScope();
		this.animations.to(this.motion, {
			progress: 1,
			duration: 2,
			ease: "power1.inOut",
			repeat: -1,
			yoyo: true,
			onUpdate: this.applyGeometry
		});
	}

	resize(layout: LayoutSnapshot): void {
		this.layout = layout;
		this.applyGeometry();
	}

	exit(): void {
		this.animations?.destroy();
		this.animations = null;

		if (this.marker) {
			this.marker.off("pointertap",this.handleMarkerTap);
			this.layers.world.removeChild(this.marker);
			this.marker.destroy();
			this.marker = null;
		}

		if (this.markerRing) {
			this.layers.effects.removeChild(this.markerRing);
			this.markerRing.destroy();
			this.markerRing = null;
		}

		this.ctaButton?.dispose();
		this.ctaButton = null;

		this.layout = null;
		this.motion.progress = 0;
	}

	private readonly applyGeometry = (): void => {
		if (!this.layout || !this.marker || !this.markerRing || !this.ctaButton) return;

		const { safeBounds, contentScale } = this.layout;
		const horizontalPadding = 80 * contentScale;
		const startX = safeBounds.x + horizontalPadding;
		const endX = safeBounds.x + safeBounds.width - horizontalPadding;
		const x = startX + (endX - startX) * this.motion.progress;
		const y = safeBounds.y + safeBounds.height * 0.5;

		this.marker.position.set(x, y);
		this.marker.scale.set(contentScale);

		this.markerRing.position.set(x, y);
		this.markerRing.scale.set(contentScale);
		this.markerRing.alpha = 0.35 + Math.sin(this.motion.progress * Math.PI) * 0.65;

		this.ctaButton.position.set(
			safeBounds.x + safeBounds.width * 0.5,
			safeBounds.y + safeBounds.height - 80 * contentScale,
		);
		this.ctaButton.scale.set(contentScale);
	}

	private readonly handleMarkerTap = (): void => {
		this.options.onFirstInteraction();
  		this.options.onComplete();
	};
}
