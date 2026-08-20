import type { LayoutSnapshot } from "../layout/LayoutTypes";

export interface Scene{
	enter(): void | Promise<void>;
	resize(layout: LayoutSnapshot): void;
	exit(): void;
}
