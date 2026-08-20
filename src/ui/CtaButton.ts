import {Container, Graphics, Rectangle, Text} from "pixi.js";

const BUTTON_WIDTH = 360;
const BUTTON_HEIGHT = 96;
const BUTTON_RADIUS = 24;

export class CtaButton extends Container {
	private readonly background: Graphics;
	private readonly labelText: Text;
	private readonly onActivate: () => void;

	constructor(text: string, onActivate: () => void) {
		super({ label: "cta-button" });

		this.onActivate = onActivate;
		this.background = new Graphics().roundRect(
		    -BUTTON_WIDTH * 0.5,
		    -BUTTON_HEIGHT * 0.5,
		    BUTTON_WIDTH,
		    BUTTON_HEIGHT,
		    BUTTON_RADIUS,
	    ).fill({ color: "#22c55e" });

		this.labelText = new Text({
		    text,
		    style: {
			    fill: "#ffffff",
			    fontFamily: "Arial, sans-serif",
			    fontSize: 36,
			    fontWeight: "700",
			    align: "center",
		    },
		});

		this.labelText.anchor.set(0.5);
		this.addChild(this.background, this.labelText);
		this.eventMode = "static";
		this.cursor = "pointer";

		this.hitArea = new Rectangle(
		    -BUTTON_WIDTH * 0.5,
		    -BUTTON_HEIGHT * 0.5,
		    BUTTON_WIDTH,
		    BUTTON_HEIGHT,
		);

		this.on("pointertap", this.handlePointerTap);
	}

	dispose(): void {
		this.off("pointertap", this.handlePointerTap);
		this.removeFromParent();
		this.destroy({ children: true });
	}

	private readonly handlePointerTap = (): void => {
		this.onActivate();
	};
}
