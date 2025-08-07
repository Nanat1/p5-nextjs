'use client'; // using App Router
// P5.js can only run on the client side

import React, { useEffect, useRef, useState } from 'react';
// Import P5.js by "import p5 from 'p5'" can cause "Runtime error window is not defined"
// instead, see line 26

const P5PhysicsDraw: React.FC = () => {
    // the element to be displayed in HTML
    const sketchRef = useRef<HTMLDivElement>(null);
    // the element of p5 instance
    const p5InstanceRef = useRef(null);
    // to prevent Console Error:
    // A tree hydrated, but some attributes of the server rendered HTML didn't match the client properties.
    const [hasMounted, setHasMounted] = useState(false);

    useEffect(() => {
        setHasMounted(true);
    }, []);

    useEffect(() => {
        if (!hasMounted) return;

        const wid = 1040;
        const hei = 640;

        // another way to write "async function loadP5() {}"
        const loadP5 = async () => {
            const p5 = (await import('p5')).default;

            const sketch = (p) => {
                let mouseX, mouseY = 0;
                const x = [10, 50, 60, 100, 110, 160, 70, 400];
                const y = [50, 100, 150, 200, 50, 100, 150, 200];
                const vx = [1, -1, 1, -1, 1, -1, 1, -1, 1, -1];
                const vy = [1, 1, -1, -1, 1, 1, -1, -1, 1, 1];
                let v = 5;
                let customFont;
                let txt;

                // The preload() function has been removed in p5.js 2.0
                // p.preload = () => {
                // customFont = p.loadFont('/fonts/JetBrainsMono-Bold.ttf');
                // };

                // add async
                p.setup = async () => {
                    customFont = await p.loadFont('/fonts/JetBrainsMono-Bold.ttf');
                    p.createCanvas(wid, hei);
                    p.textFont(customFont);
                    p.textSize(15);
                    // p.textFont('Courier New');
                    p.fill(0);

                    }

                p.draw = () => {
                    p.background('#cccccc');
                    mouseX = p.mouseX;
                    mouseY = p.mouseY;
                    v = 1 + mouseY / 50;
                    p.strokeWeight(1);
                    p.line(0, mouseY, mouseX, mouseY);
                    txt = "speed" + v;
                    p.text(txt, 0, mouseY);
                    p.strokeWeight(5);
                    p.line(mouseX, 0, mouseX, hei);
                    for (let i = 0; i < x.length; i += 1) {
                        p.circle(x[i], y[i], 30);
                        x[i] += v * vx[i];
                        y[i] += v * vy[i];
                        if (x[i] > mouseX - 10) {
                            vx[i] = -1;
                        }
                        if (x[i] < 0) {
                            vx[i] = 1;
                        }
                        if (y[i] > hei) {
                            vy[i] = -1;
                        }
                        if (y[i] < 0) {
                            vy[i] = 1;
                        }

                    }


                }

            }

            if (sketchRef.current) p5InstanceRef.current = new p5(sketch, sketchRef.current);
        }

        loadP5();

        return () => {
            p5InstanceRef.current?.remove();
        };
    }, [hasMounted])

    // ensure the DOM is rendered only on the client
    if (!hasMounted) return (
        <div>Loading...</div>
    )

    return (
        <div ref={sketchRef}/>
    )
}

export default P5PhysicsDraw
