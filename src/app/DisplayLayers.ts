import { Container } from "pixi.js";

/* TYPES */
export interface DisplayLayers{
	readonly background: Container;
	readonly world: Container;
	readonly effects: Container;
	readonly ui: Container;
	readonly tutorial: Container;
	readonly overlay: Container;
}

/* CREATE */
export function createDisplayLayers(stage: Container): DisplayLayers {
	/* Create layers for related objects */
	const layers: DisplayLayers = {
		background: new Container({label: "background"}),
		world: new Container({label: "world"}),
		effects: new Container({label: "effects"}),
		ui: new Container({label: "ui"}),
		tutorial: new Container({label: "tutorial"}),
		overlay: new Container({label: "overlay"}),
	};

	stage.addChild(layers.background, layers.world, layers.effects, layers.ui, layers.tutorial, layers.overlay);
	return layers;
}
