import type { LayoutSnapshot } from "../layout/LayoutTypes";
import type { Scene } from "./Scene";

export class SceneManager{
	private currentScene: Scene | null = null;
	private destroyed = false;

	async change(nextScene: Scene, layout: LayoutSnapshot): Promise<void>{
		if (this.destroyed) throw new Error("Cannot change scenes after destroy.");

		this.currentScene?.exit();
		this.currentScene = nextScene;

		await nextScene.enter();

		if (this.destroyed || this.currentScene !== nextScene) {
			nextScene.exit();
			return;
		}

		nextScene.resize(layout);
	}

	resize(layout: LayoutSnapshot): void{
		this.currentScene?.resize(layout);
	}

	destroy(): void{
		if (this.destroyed) return;

		this.destroyed = true;
		this.currentScene?.exit();
		this.currentScene = null;
	}
}
