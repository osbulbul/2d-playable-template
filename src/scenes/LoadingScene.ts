import {Graphics, Text} from "pixi.js";
import type { DisplayLayers } from "../app/DisplayLayers";
import type { LayoutSnapshot } from "../core/layout/LayoutTypes";
import type { Scene } from "../core/scenes/Scene";

export class LoadingScene implements Scene {
	private background: Graphics | null = null;
	private progressBar: Graphics | null = null;
	private label: Text | null = null;
	private readonly layers: DisplayLayers;

	private layout: LayoutSnapshot | null = null;
	private progress = 0;

	constructor(layers: DisplayLayers) {
		this.layers = layers;
	}

	enter(): void {
		this.background = new Graphics();
		this.progressBar = new Graphics();

		this.label = new Text({
			text: "LOADING 0%",
			style: {
				fill: "#ffffff",
				fontFamily: "Arial, sans-serif",
				fontSize: 32,
				fontWeight: "700",
			},
		});

		this.label.anchor.set(0.5);

		this.layers.overlay.addChild(this.background, this.progressBar, this.label);
	}

	resize(layout: LayoutSnapshot): void {
		this.layout = layout;
		this.redraw();
	}

	setProgress(progress: number): void {
		this.progress = Math.min(1, Math.max(0, progress));
		this.redraw();
	}

	exit(): void {
		this.background?.removeFromParent();
		this.background?.destroy();
		this.background = null;

		this.progressBar?.removeFromParent();
		this.progressBar?.destroy();
		this.progressBar = null;

		this.label?.removeFromParent();
		this.label?.destroy();
		this.label = null;

		this.layout = null;
	}

	private redraw(): void {
		if (!this.layout || !this.background || !this.progressBar || !this.label) return;

		const {viewportWidth, viewportHeight, viewportCenter, safeBounds, contentScale} = this.layout;

		this.background.clear().rect(0, 0, viewportWidth, viewportHeight).fill({ color: "#111827" });

		const barWidth = Math.min(520 * contentScale, safeBounds.width);
		const barHeight = 32 * contentScale;
		const barRadius = barHeight * 0.5;

		const barX = viewportCenter.x - barWidth * 0.5;
		const barY = viewportCenter.y - barHeight * 0.5;

		this.progressBar.clear().roundRect(barX, barY, barWidth, barHeight, barRadius).fill({ color: "#334155" });

		const fillWidth = barWidth * this.progress;

		if (fillWidth > 0) {
			this.progressBar.roundRect(barX, barY, fillWidth, barHeight, Math.min(barRadius, fillWidth * 0.5)).fill({ color: "#22c55e" });
		}

		this.label.text = `LOADING ${Math.round(this.progress * 100)}%`;
		this.label.position.set(viewportCenter.x, barY - 52 * contentScale);
		this.label.scale.set(contentScale);
	}
}
