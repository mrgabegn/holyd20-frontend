import { useEffect, useRef } from "react";
import { Application, Container, Graphics } from "pixi.js";

const GOLD = 0xc7a55b;
const PALE_GOLD = 0xe1c677;

function drawPolygon(graphics: Graphics, sides: number, radius: number, rotation = 0) {
  for (let index = 0; index <= sides; index += 1) {
    const angle = rotation + (index / sides) * Math.PI * 2;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;

    if (index === 0) {
      graphics.moveTo(x, y);
    } else {
      graphics.lineTo(x, y);
    }
  }
}

export function SacredCanvas() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let disposed = false;
    let application: Application | undefined;
    let observer: ResizeObserver | undefined;

    void (async () => {
      const app = new Application();
      await app.init({
        resizeTo: host,
        antialias: true,
        autoDensity: true,
        resolution: Math.min(window.devicePixelRatio, 2),
        backgroundAlpha: 0,
        preference: "webgl",
        powerPreference: "low-power",
      });

      if (disposed) {
        app.destroy(true);
        return;
      }

      application = app;
      app.canvas.setAttribute("aria-hidden", "true");
      host.appendChild(app.canvas);

      const sigil = new Container();
      const geometry = new Graphics();
      const sparks = new Container();
      sigil.addChild(geometry);
      app.stage.addChild(sigil, sparks);

      const particles = Array.from({ length: 32 }, (_, index) => {
        const particle = new Graphics()
          .circle(0, 0, index % 5 === 0 ? 1.5 : 0.8)
          .fill({ color: index % 4 === 0 ? PALE_GOLD : GOLD, alpha: 0.5 });
        particle.alpha = 0.18 + (index % 6) * 0.07;
        sparks.addChild(particle);
        return particle;
      });

      const redraw = () => {
        const width = host.clientWidth;
        const height = host.clientHeight;
        const radius = Math.max(160, Math.min(width, height) * 0.36);

        sigil.position.set(width * 0.36, height * 0.43);
        geometry.clear();

        for (let ring = 1; ring <= 4; ring += 1) {
          geometry
            .circle(0, 0, radius * (0.35 + ring * 0.16))
            .stroke({
              color: ring % 2 === 0 ? PALE_GOLD : GOLD,
              width: ring === 4 ? 1.2 : 0.7,
              alpha: 0.12 + ring * 0.025,
            });
        }

        drawPolygon(geometry, 6, radius * 0.8, Math.PI / 6);
        geometry.stroke({ color: GOLD, width: 0.8, alpha: 0.16 });
        drawPolygon(geometry, 3, radius * 0.7, -Math.PI / 2);
        geometry.stroke({ color: PALE_GOLD, width: 0.8, alpha: 0.15 });
        drawPolygon(geometry, 3, radius * 0.7, Math.PI / 2);
        geometry.stroke({ color: PALE_GOLD, width: 0.8, alpha: 0.11 });

        for (let ray = 0; ray < 12; ray += 1) {
          const angle = (ray / 12) * Math.PI * 2;
          geometry
            .moveTo(Math.cos(angle) * radius * 0.32, Math.sin(angle) * radius * 0.32)
            .lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius)
            .stroke({ color: GOLD, width: 0.55, alpha: 0.11 });
        }

        particles.forEach((particle, index) => {
          const angle = (index / particles.length) * Math.PI * 2 + index * 0.71;
          const distance = radius * (0.42 + (index % 8) * 0.075);
          particle.position.set(
            width * 0.36 + Math.cos(angle) * distance,
            height * 0.43 + Math.sin(angle) * distance,
          );
        });
      };

      redraw();
      observer = new ResizeObserver(redraw);
      observer.observe(host);

      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!reduceMotion) {
        app.ticker.add((ticker) => {
          sigil.rotation += ticker.deltaTime * 0.000055;
          particles.forEach((particle, index) => {
            particle.alpha =
              0.2 + Math.sin(app.ticker.lastTime * 0.0007 + index) * 0.12;
          });
        });
      }
    })();

    return () => {
      disposed = true;
      observer?.disconnect();
      application?.destroy(true, { children: true });
    };
  }, []);

  return <div className="sacred-canvas" ref={hostRef} aria-hidden="true" />;
}

