import { useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent, ReactNode } from "react";

interface SwipeCardStackProps<T> {
	items: T[];
	activeIndex: number;
	onIndexChange: (nextIndex: number) => void;
	renderCard: (item: T, isTop: boolean) => ReactNode;
	emptyState?: ReactNode;
}

const SWIPE_THRESHOLD = 90;

export function SwipeCardStack<T>({
	items,
	activeIndex,
	onIndexChange,
	renderCard,
	emptyState,
}: SwipeCardStackProps<T>) {
	const [drag, setDrag] = useState({ x: 0, y: 0, dragging: false });
	const start = useRef({ x: 0, y: 0 });

	if (activeIndex >= items.length) {
		return <>{emptyState}</>;
	}

	const visible = items.slice(activeIndex, activeIndex + 3);

	function onPointerDown(e: ReactPointerEvent<HTMLDivElement>) {
		// Ignore drags started on interactive elements (links, buttons) so
		// native click/navigation still works there instead of eating the
		// pointerdown into a swipe gesture.
		const target = e.target as HTMLElement;
		if (target.closest("a, button")) return;

		e.currentTarget.setPointerCapture(e.pointerId);
		start.current = { x: e.clientX, y: e.clientY };
		setDrag({ x: 0, y: 0, dragging: true });
	}

	function onPointerMove(e: ReactPointerEvent<HTMLDivElement>) {
		if (!drag.dragging) return;
		// Prevent the browser from turning this into a native scroll/drag
		// gesture, which was swallowing the move events before they ever
		// reached our handler.
		if (e.cancelable) e.preventDefault();
		setDrag({
			x: e.clientX - start.current.x,
			y: e.clientY - start.current.y,
			dragging: true,
		});
	}

	function finishDrag(e: ReactPointerEvent<HTMLDivElement>) {
		e.currentTarget.releasePointerCapture(e.pointerId);
		// Always advance; let parent handle bounds
		if (Math.abs(drag.x) > SWIPE_THRESHOLD) {
			onIndexChange(activeIndex + 1);
		}
		setDrag({ x: 0, y: 0, dragging: false });
	}

	return (
		<div
			className="relative h-full w-full"
			style={{ touchAction: "none" }}
			onPointerDown={onPointerDown}
			onPointerMove={onPointerMove}
			onPointerUp={finishDrag}
			onPointerCancel={finishDrag}>
			{visible.map((item, depth) => {
				const isTop = depth === 0;
				const rotate = isTop ? drag.x / 20 : 0;
				const x = isTop ? drag.x : 0;
				const y = isTop ? drag.y * 0.3 : depth * 12;
				const scale = 1 - depth * 0.035;
				const opacity = 1 - depth * 0.18;
				const swipeStrength = Math.min(Math.abs(drag.x) / SWIPE_THRESHOLD, 1);

				return (
					<div
						key={activeIndex + depth}
						className="absolute inset-0 select-none"
						style={{
							zIndex: 10 - depth,
							transform: `translate(${x}px, ${y}px) rotate(${rotate}deg) scale(${scale})`,
							opacity,
							transition:
								isTop && drag.dragging
									? "none"
									: "transform 320ms ease, opacity 320ms ease",
							cursor: isTop ? (drag.dragging ? "grabbing" : "grab") : "default",
							pointerEvents: isTop ? "auto" : "none",
						}}
						onDragStart={(e) => e.preventDefault()}>
						{renderCard(item, isTop)}
						{isTop && drag.x !== 0 && (
							<div
								className="pointer-events-none absolute top-6 rounded-lg border-2 border-primary px-3 py-1 font-display text-sm font-bold text-primary"
								style={{
									left: drag.x > 0 ? 20 : "auto",
									right: drag.x < 0 ? 20 : "auto",
									opacity: swipeStrength,
									transform: `rotate(${drag.x > 0 ? -8 : 8}deg)`,
								}}>
								{drag.x > 0 ? "পরের খবর" : "বাদ দিন"}
							</div>
						)}
					</div>
				);
			})}
		</div>
	);
}
