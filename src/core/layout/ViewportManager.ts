/* TYPES */
export type Orientation = "portrait" | "landscape";

export interface ViewportSnapshot{
	readonly width: number;
	readonly height: number;
	readonly resolution: number;
	readonly orientation: Orientation;
}

export type ViewportListener = (viewport: ViewportSnapshot) => void;

/* MANAGER */
const MAX_DPR = 2;
export class ViewportManager{
	private readonly listeners = new Set<ViewportListener>();
	private animationFrameId: number | null = null;
	private snapshot: ViewportSnapshot = this.measure();

	constructor() {
		/* Recalculate everything on resize */
		window.addEventListener("resize", this.scheduleUpdate);
		window.addEventListener("orientationchange", this.scheduleUpdate);
		window.visualViewport?.addEventListener("resize", this.scheduleUpdate);
		window.visualViewport?.addEventListener("scroll", this.scheduleUpdate);
	}

	get current(): ViewportSnapshot{
		return this.snapshot;
	}

	subscribe(listener: ViewportListener): () => void{
		this.listeners.add(listener);
		listener(this.snapshot);

		return () => {
			this.listeners.delete(listener);
		}
	}

	destroy(): void{
		window.removeEventListener("resize", this.scheduleUpdate);
		window.removeEventListener("orientationchange", this.scheduleUpdate);
		window.visualViewport?.removeEventListener("resize", this.scheduleUpdate);
		window.visualViewport?.removeEventListener("scroll", this.scheduleUpdate);

		if (this.animationFrameId !== null) {
			cancelAnimationFrame(this.animationFrameId);
			this.animationFrameId = null;
		}

		this.listeners.clear();
	}

	private readonly scheduleUpdate = (): void => {
		if (this.animationFrameId !== null) return;

		this.animationFrameId = requestAnimationFrame(() => {
			this.animationFrameId = null;
			this.update();
		});
	}

	private update(): void{
		const nextSnapshot = this.measure();
		if (this.isEqual(this.snapshot, nextSnapshot)) return;

		this.snapshot = nextSnapshot;

		for (const listener of this.listeners) {
			listener(nextSnapshot);
		}
	}

	private measure(): ViewportSnapshot {
		const visualViewport = window.visualViewport;
		const width = Math.max(1, Math.round(visualViewport?.width ?? window.innerWidth));
		const height = Math.max(1, Math.round(visualViewport?.height ?? window.innerHeight));
		const resolution = Math.min(window.devicePixelRatio || 1, MAX_DPR);

		return Object.freeze({width, height, resolution, orientation: width >= height ? "landscape" : "portrait"});
	}

	private isEqual(current: ViewportSnapshot, next: ViewportSnapshot): boolean{
		return (
			current.width === next.width &&
			current.height === next.height &&
			current.resolution === next.resolution &&
			current.orientation === next.orientation
		);
	}
}
