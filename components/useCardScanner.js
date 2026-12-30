import { useEffect, useRef, useState } from "react";

function offset(from, to) {
  return {
    x: to.left + to.width / 2 - (from.left + from.width / 2),
    y: to.top + to.height / 2 - (from.top + from.height / 2),
  };
}

function translate(x, y) {
  return `translate3d(${x}px, ${y}px, 0)`;
}

export default function useCardScanner(onScan, options = {}) {
  const { carousel = false, onSwipeStart, onSwipeMove, onSwipeEnd, onBeforeScan, onScanComplete } = options;
  const deck = useRef(null);
  const reader = useRef(null);
  const cards = useRef([]);
  const drag = useRef(null);
  const flight = useRef(null);
  const ignoreClick = useRef(false);
  const callbacks = useRef({ onSwipeStart, onSwipeMove, onSwipeEnd, onBeforeScan, onScanComplete });
  callbacks.current = { onSwipeStart, onSwipeMove, onSwipeEnd, onBeforeScan, onScanComplete };

  const [scanning, setScanning] = useState(null);
  const [carried, setCarried] = useState(null);
  const [over, setOver] = useState(false);

  function cancelDrag() {
    const current = drag.current;
    if (!current) return;
    drag.current = null;
    const { button, pointerId, mode } = current;
    button.style.transform = "";
    if (button.hasPointerCapture(pointerId)) button.releasePointerCapture(pointerId);
    if (mode === "swipe") callbacks.current.onSwipeEnd?.(0);
    setCarried(null);
    setOver(false);
  }

  useEffect(() => {
    function escape(event) {
      if (event.key === "Escape") cancelDrag();
    }
    window.addEventListener("keydown", escape);
    window.addEventListener("blur", cancelDrag);
    window.addEventListener("resize", cancelDrag);
    return () => {
      window.removeEventListener("keydown", escape);
      window.removeEventListener("blur", cancelDrag);
      window.removeEventListener("resize", cancelDrag);
      flight.current?.cancel();
    };
  }, []);

  function scan(index) {
    const card = cards.current[index];
    if (!card || !reader.current) {
      onScan(index);
      return;
    }
    const start = card.style.transform || "none";
    cancelDrag();
    flight.current?.cancel();
    // Flatten parent carousel slot transform before measuring exact screen coordinates.
    callbacks.current.onBeforeScan?.(index);
    // Start playback during the gesture, including on mobile Safari.
    onScan(index);
    const from = card.parentElement.getBoundingClientRect();
    const to = reader.current.getBoundingClientRect();
    const { x, y } = offset(from, to);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const docked = `${translate(x, y)} perspective(850px) rotateX(12deg) scale(${0.94 * to.width / from.width})`;
    setScanning(index);
    const animation = card.animate(reduced ? [{ opacity: 0.8 }, { opacity: 1 }] : [
      { transform: start, easing: "cubic-bezier(.23,.85,.32,1)" },
      { transform: docked, offset: 0.30 },
      { transform: docked, offset: 0.72, easing: "cubic-bezier(.4,0,.2,1)" },
      { transform: "none" },
    ], { duration: reduced ? 180 : 1200 });
    flight.current = animation;
    animation.onfinish = () => {
      if (flight.current === animation) {
        flight.current = null;
        setScanning(null);
        callbacks.current.onScanComplete?.(index);
      }
    };
    animation.oncancel = () => {
      if (flight.current === animation) {
        flight.current = null;
      }
    };
  }

  // A little tolerance around the whole unit makes a thumb drop forgiving.
  function onReader({ clientX, clientY }) {
    const { left, top, right, bottom } = deck.current.getBoundingClientRect();
    return clientX >= left - 8 && clientX <= right + 8 &&
      clientY >= top - 8 && clientY <= bottom + 10;
  }

  function cardProps(index) {
    return {
      ref: (button) => { cards.current[index] = button; },
      onPointerDown(event) {
        if (!event.isPrimary || event.button !== 0 || drag.current) return;
        const button = event.currentTarget;
        const { clientX, clientY, pointerId } = event;
        ignoreClick.current = false;
        drag.current = {
          button,
          pointerId,
          clientX,
          clientY,
          lastX: clientX,
          lastTime: performance.now(),
          velocityX: 0,
          mode: null,
        };
        button.setPointerCapture(pointerId);
      },
      onPointerMove(event) {
        const active = drag.current;
        if (!active && event.pointerType === "mouse") {
          const button = event.currentTarget;
          const { offsetX, offsetY } = event.nativeEvent;
          button.style.setProperty("--pitch", `${(0.5 - offsetY / button.clientHeight) * 20}deg`);
          button.style.setProperty("--yaw", `${(offsetX / button.clientWidth - 0.5) * 24}deg`);
          return;
        }
        if (!active || event.pointerId !== active.pointerId) return;
        const x = event.clientX - active.clientX;
        const y = event.clientY - active.clientY;
        if (!active.mode && Math.hypot(x, y) < 7) return;
        if (!active.mode) {
          ignoreClick.current = true;
          const isHorizontalSwipe = carousel && (Math.abs(x) >= Math.abs(y) * 1.1 || y > 8);
          if (isHorizontalSwipe) {
            active.mode = "swipe";
            callbacks.current.onSwipeStart?.();
          } else {
            active.mode = "carry";
            flight.current?.cancel();
            setScanning(null);
            callbacks.current.onBeforeScan?.(index);
            setCarried(index);
          }
        }
        if (active.mode === "swipe") {
          const now = performance.now();
          const dx = event.clientX - active.lastX;
          const dt = Math.max(8, now - active.lastTime);
          active.velocityX = active.velocityX * 0.55 + (dx / dt) * 16 * 0.45;
          active.lastX = event.clientX;
          active.lastTime = now;
          callbacks.current.onSwipeMove?.(dx);
          return;
        }
        active.button.style.transform = translate(x, y);
        setOver(onReader(event));
      },
      onPointerUp(event) {
        const active = drag.current;
        if (!active || event.pointerId !== active.pointerId) return;
        if (active.mode === "swipe") {
          const vel = active.velocityX;
          drag.current = null;
          if (active.button.hasPointerCapture(active.pointerId)) {
            active.button.releasePointerCapture(active.pointerId);
          }
          callbacks.current.onSwipeEnd?.(vel);
          return;
        }
        if (active.mode === "carry" && onReader(event)) scan(index);
        else cancelDrag();
      },
      onLostPointerCapture(event) {
        if (event.pointerId === drag.current?.pointerId) cancelDrag();
      },
      onClick(event) {
        if (event.detail === 0 || !ignoreClick.current) scan(index);
      },
    };
  }

  return { deck, reader, cards, scan, scanning, carried, over, cardProps };
}
