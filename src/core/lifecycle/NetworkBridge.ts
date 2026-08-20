import type {NetworkAdapter, NetworkLifecycleHandlers} from "./NetworkAdapter";

export class NetworkBridge {
	private initialized = false;
	private readySent = false;
	private startSent = false;
	private completeSent = false;
	private destroyed = false;
	private readonly adapter;

	constructor(adapter: NetworkAdapter) {
		this.adapter = adapter;
	}

	init(handlers: NetworkLifecycleHandlers): void {
		if (this.initialized) throw new Error("NetworkBridge has already been initialized.");
		if (this.destroyed) throw new Error("Cannot initialize a destroyed NetworkBridge.");

		this.adapter.init(handlers);
		this.initialized = true;
	}

	ready(): void {
		if (!this.canSend() || this.readySent) return;

		this.readySent = true;
		this.adapter.ready();
	}

	start(): void {
		if (!this.canSend() || this.startSent) return;

		this.startSent = true;
		this.adapter.start();
	}

	complete(): void {
		if (!this.canSend() || this.completeSent) return;

		this.completeSent = true;
		this.adapter.complete();
	}

	openStore(): void {
		if (!this.canSend()) return;
		this.adapter.openStore();
	}

	destroy(): void {
		if (this.destroyed) return;
		if (this.initialized) this.adapter.destroy();

		this.destroyed = true;
		this.initialized = false;
	}

	private canSend(): boolean {
		return this.initialized && !this.destroyed;
	}
}
