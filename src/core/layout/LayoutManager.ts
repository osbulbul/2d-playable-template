import type { ViewportSnapshot } from "./ViewportManager";
import type { Bounds, LayoutSnapshot, Point } from "./LayoutTypes";

const PORTRAIT_WIDTH = 720;
const PORTRAIT_HEIGHT = 1280;
const LANDSCAPE_WIDTH = 1280;
const LANDSCAPE_HEIGHT = 720;
const SAFE_PADDING = 24;

export class LayoutManager{
	private snapshot: LayoutSnapshot;

	constructor(viewport: ViewportSnapshot) {
		this.snapshot = this.calculate(viewport);
	}

	get current(): LayoutSnapshot{
		return this.snapshot;
	}

	update(viewport: ViewportSnapshot): LayoutSnapshot{
		this.snapshot = this.calculate(viewport);
		return this.snapshot;
	}

	private calculate(viewport: ViewportSnapshot): LayoutSnapshot{
		const isPortrait = viewport.orientation === 'portrait';
		const designWidth = isPortrait ? PORTRAIT_WIDTH : LANDSCAPE_WIDTH;
		const designHeight = isPortrait ? PORTRAIT_HEIGHT : LANDSCAPE_HEIGHT;
		const contentScale = Math.min(viewport.width / designWidth, viewport.height / designHeight);
		const contentWidth = designWidth * contentScale;
		const contentHeight = designHeight * contentScale;
		const safePadding = SAFE_PADDING * contentScale;

		const contentBounds = freezeBounds({
			x: (viewport.width - contentWidth) * 0.5,
			y: (viewport.height - contentHeight) * 0.5,
			width: contentWidth,
			height: contentHeight
		});

		const safeBounds = freezeBounds({
			x: contentBounds.x + safePadding,
			y: contentBounds.y + safePadding,
			width: Math.max(0, contentBounds.width - safePadding * 2),
			height: Math.max(0, contentBounds.height - safePadding * 2)
		});

		const viewportCenter = freezePoint({
			x: viewport.width * 0.5,
			y: viewport.height * 0.5,
		});

		return Object.freeze({
			viewportWidth: viewport.width,
			viewportHeight: viewport.height,
			resolution: viewport.resolution,
			orientation: viewport.orientation,
			designWidth,
			designHeight,
			contentScale,
			viewportCenter,
			contentBounds,
			safeBounds
		});
	}
}

function freezePoint(point: Point): Point{
	return Object.freeze(point);
}

function freezeBounds(bounds: Bounds): Bounds{
	return Object.freeze(bounds);
}
