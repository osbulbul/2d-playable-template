export interface Point{
	readonly x: number;
	readonly y: number;
}

export interface Bounds{
	readonly x: number;
	readonly y: number;
	readonly width: number;
	readonly height: number;
}

export interface LayoutSnapshot{
	readonly viewportWidth: number;
	readonly viewportHeight: number;
	readonly resolution: number;
	readonly orientation: "portrait" | "landscape";

	readonly designWidth: number;
	readonly designHeight: number;
	readonly contentScale: number;

	readonly viewportCenter: Point;
	readonly contentBounds: Bounds;
	readonly safeBounds: Bounds;
}
