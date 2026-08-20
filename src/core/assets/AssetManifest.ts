export interface AssetDefinition {
	readonly alias: string;
	readonly src: string;
}

export interface AssetBundle {
	readonly id: string;
	readonly assets: readonly AssetDefinition[];
}

export const gameAssetBundle: AssetBundle = {
	id: "game",
	assets: [
		// { alias: "logo", src: logoUrl },
	],
};
