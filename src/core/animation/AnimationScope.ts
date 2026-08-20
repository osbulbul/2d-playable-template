import gsap from "gsap";

export class AnimationScope{
	private readonly animations = new Set<gsap.core.Animation>();
	private destroyed = false;

	to(target: gsap.TweenTarget, vars: gsap.TweenVars): gsap.core.Tween {
    	this.assertUsable();
    	return this.track(gsap.to(target, vars));
	}

	fromTo(target: gsap.TweenTarget, fromVars: gsap.TweenVars, toVars: gsap.TweenVars): gsap.core.Tween {
    	this.assertUsable();
	    return this.track(gsap.fromTo(target, fromVars, toVars));
	}

	timeline(vars?: gsap.TimelineVars): gsap.core.Timeline {
    	this.assertUsable();
    	return this.track(gsap.timeline(vars));
	}

	delayedCall(delay: number, callback: () => void): gsap.core.Tween {
    	this.assertUsable();
    	return this.track(gsap.delayedCall(delay, callback));
	}

	add<T extends gsap.core.Animation>(animation: T): T {
	    this.assertUsable();
	    return this.track(animation);
	}

	pause(): void {
	    if (this.destroyed) return;

	    for (const animation of this.animations) {
		    animation.pause();
	    }
	}

	resume(): void {
	    if (this.destroyed) return;

	    for (const animation of this.animations) {
	    	animation.resume();
	    }
	}

	destroy(): void {
    	if (this.destroyed) return;
    	this.destroyed = true;

	    for (const animation of this.animations) {
		    animation.kill();
	    }

    	this.animations.clear();
	}

	private track<T extends gsap.core.Animation>(animation: T): T {
    	this.animations.add(animation);
    	return animation;
	}

	private assertUsable(): void {
    	if (this.destroyed) throw new Error("Cannot use a destroyed AnimationScope.");
  	}
}
