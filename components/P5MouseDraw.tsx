'use client'; // using App Router
// P5.js can only run on the client side

import React, { useEffect, useRef, useState } from 'react';
// Import P5.js by "import p5 from 'p5'" can cause "Runtime error window is not defined"
// instead, see line 26

const P5MouseDraw: React.FC = () => {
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
        const hei = 1040;
        const txtn = "MY ";
        const txt = "THROUGH ME THE WAY INTO THE SUFFERING CITY, " +
            "THROUGH ME THE WAY TO THE ETERNAL PAIN, " +
            "THROUGH ME THE WAY THAT RUNS AMONG THE LOST. " +
            "JUSTICE URGED ON MY HIGH ARTIFICER; " +
            "MY MAKER WAS DIVINE AUTHORITY, " +
            "THE HIGHEST WISDOM, AND THE PRIMAL LOVE. " +
            "BEFORE ME NOTHING BUT ETERNAL THINGS " +
            "WERE MADE, AND I ENDURE ETERNALLY. " +
            "ABANDON EVERY HOPE, WHO ENTER HERE.";
        const txtp = "If we can decide before the beginning of our life / What shall all our tears be for in our time / Could we have earned a better ending than assigned / If we can find happiness and peace, knowing our limits / Not seeking changes just sustaining our life / Then we won’t regret so much of wasting our time"

        // another way to write "async function loadP5() {}"
        const loadP5 = async () => {
            const p5 = (await import('p5')).default;

            const sketch = (p) => {
                let mouseX, mouseL, mouseR, mouseY, mouseT, mouseB = 0;
                const rad = 350;
                const spaceW = 60;
                const spaceH = spaceW + 20;
                const size = 80;
                let mouseIsPressed = false;
                const w = [];
                const h = [];
                let customFont;

                // The preload() function has been removed in p5.js 2.0
                // p.preload = () => {
                    // customFont = p.loadFont('/fonts/JetBrainsMono-Bold.ttf');
                // };

                // add async
                p.setup = async () => {
                    customFont = await p.loadFont('/fonts/JetBrainsMono-Bold.ttf');

                    p.createCanvas(wid, hei);
                    const widBorder = wid - 20;
                    for (let x = 0; x < txt.length; x += 1) {
                        w[x] = (x * spaceW % widBorder) + 10;
                        h[x] = Math.floor(x * spaceW / widBorder) * spaceH + size;
                    }
                };

                p.draw = () => {
                    p.background('#cccccc');
                    p.textFont(customFont);
                    p.textSize(size);
                    // p.textFont('Courier New');
                    p.fill(0);
                    for (let x = 0; x < txt.length; x += 1) {
                        p.text(txt[x], w[x], h[x]);
                    }
                }

                p.mousePressed = () => {
                    mouseIsPressed = true;
                    mouseX = p.mouseX;
                    mouseL = mouseX - rad;
                    mouseR = mouseX + rad;
                    mouseY = p.mouseY;
                    mouseT = mouseY - rad;
                    mouseB = mouseY + rad;
                    for (let x = 0; x < txt.length; x += 1) {
                        if (w[x] < mouseR && w[x] > mouseL && h[x] < mouseB && h[x] > mouseT) {
                            const disX = w[x] - mouseX;
                            const disY = h[x] - mouseY;
                            const dis = Math.sqrt(disX * disX + disY * disY);
                            if (dis < rad) {
                                w[x] = disX * rad / dis + mouseX;
                                h[x] = disY * rad / dis + mouseY;
                            }

                        }
                    }
                    console.log(mouseX, mouseY, mouseIsPressed);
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
        <div className="font-mono" ref={sketchRef}/>
    )
}

export default P5MouseDraw;
