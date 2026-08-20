import {Graphics, Text} from "pixi.js";
import type { DisplayLayers } from "../app/DisplayLayers";
import type { LayoutSnapshot } from "../core/layout/LayoutTypes";
import type { Scene } from "../core/scenes/Scene";
import { CtaButton } from "../ui/CtaButton";

export interface EndcardSceneOptions {
	readonly onCta: () => void;
}

export class EndcardScene implements Scene {
	private background: Graphics | null = null;
	private title: Text | null = null;
	private ctaButton: CtaButton | null = null;
	private readonly layers: DisplayLayers;
	private readonly options: EndcardSceneOptions;

	constructor(layers: DisplayLayers, options: EndcardSceneOptions) {
		this.layers = layers;
		this.options = options;
	}

	enter(): void {
		this.background = new Graphics();

		this.title = new Text({
		    text: "GREAT JOB!",
		    style: {
			    fill: "#ffffff",
			    fontFamily: "Arial, sans-serif",
			    fontSize: 64,
			    fontWeight: "700",
			    align: "center",
		    },
		});
		this.title.anchor.set(0.5);

		this.ctaButton = new CtaButton("INSTALL NOW",this.options.onCta);
		this.layers.overlay.addChild(this.background, this.title, this.ctaButton);
	}

	resize(layout: LayoutSnapshot): void {
		if (!this.background || !this.title || !this.ctaButton) return;

		const {viewportWidth, viewportHeight, viewportCenter, safeBounds, contentScale} = layout;

		this.background.clear().rect(0, 0, viewportWidth, viewportHeight).fill({ color: "#172554" });
		this.title.position.set(viewportCenter.x, safeBounds.y + safeBounds.height * 0.35);
		this.title.scale.set(contentScale);
		this.ctaButton.position.set(viewportCenter.x, safeBounds.y + safeBounds.height * 0.7);
		this.ctaButton.scale.set(contentScale);
	}

	exit(): void {
		if (this.background) {
		    this.background.removeFromParent();
		    this.background.destroy();
		    this.background = null;
		}

		if (this.title) {
		    this.title.removeFromParent();
		    this.title.destroy();
		    this.title = null;
		}

		this.ctaButton?.dispose();
		this.ctaButton = null;
	}
}
