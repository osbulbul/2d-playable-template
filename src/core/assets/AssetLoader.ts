import { Assets } from "pixi.js";
import type {AssetBundle, AssetDefinition} from "./AssetManifest";

export type AssetProgressListener = (progress: number) => void;

export class AssetLoader {
	private readonly loadingBundles 	= new Map<string, Promise<void>>();
	private readonly loadedBundles 		= new Set<string>();
	private readonly registeredAssets 	= new Map<string, string>();
	private readonly loadedAliases 		= new Set<string>();
	private destroyed = false;

	loadBundle(bundle: AssetBundle, onProgress?: AssetProgressListener): Promise<void> {
		if (this.destroyed) return Promise.reject(new Error("Cannot load assets after AssetLoader destruction."));

		if (this.loadedBundles.has(bundle.id)) {
			onProgress?.(1);
			return Promise.resolve();
		}

		const existingPromise = this.loadingBundles.get(bundle.id);
		if (existingPromise) return existingPromise;

		const loadingPromise = this.performLoad(bundle, onProgress).finally(() => {
			this.loadingBundles.delete(bundle.id);
		});

		this.loadingBundles.set(bundle.id, loadingPromise);
		return loadingPromise;
	}

	async destroy(): Promise<void> {
		if (this.destroyed) return;

		this.destroyed = true;
		await Promise.allSettled(this.loadingBundles.values());
		const aliases = [...this.loadedAliases];

		this.loadingBundles.clear();
		this.loadedBundles.clear();
		this.loadedAliases.clear();
		this.registeredAssets.clear();

		if (aliases.length > 0) await Assets.unload(aliases);
	}

	private async performLoad(bundle: AssetBundle, onProgress?: AssetProgressListener): Promise<void> {
		if (bundle.assets.length === 0) {
			if (!this.destroyed) this.loadedBundles.add(bundle.id);

			onProgress?.(1);
			return;
		}

		const aliases = bundle.assets.map((asset) => {
			this.registerAsset(asset);
			return asset.alias;
		});

		try {
			await Assets.load(aliases, (progress) => {
				onProgress?.(progress);
			});

			if (this.destroyed) {
				await Assets.unload(aliases);
				return;
			}

			for (const alias of aliases) {
				this.loadedAliases.add(alias);
			}

			this.loadedBundles.add(bundle.id);
			onProgress?.(1);
		} catch (error) {
			throw new Error(`Failed to load asset bundle "${bundle.id}".`,{ cause: error });
		}
	}

	private registerAsset(asset: AssetDefinition): void {
		const existingSource = this.registeredAssets.get(asset.alias);

		if (existingSource) {
			if (existingSource !== asset.src) throw new Error(`Asset alias "${asset.alias}" is already registered with another source.`);
			return;
		}

		Assets.add({
			alias: asset.alias,
			src: asset.src,
		});

		this.registeredAssets.set(asset.alias, asset.src);
	}
}
