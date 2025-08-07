'use client'; // using App Router
// P5.js can only run on the client side

import React, { useEffect, useRef, useState } from 'react';
// Import P5.js by "import p5 from 'p5'" can cause "Runtime error window is not defined"
// instead, see line 26

const P5WebcamDraw: React.FC = () => {
    // the element to be displayed in HTML
    const sketchRef = useRef<HTMLDivElement>(null);
    // the element of p5 instance
    const p5InstanceRef = useRef(null);
    // to prevent Console Error:
    // A tree hydrated but some attributes of the server rendered HTML didn't match the client properties.
    const [hasMounted, setHasMounted] = useState(false);

    useEffect(() => {
        setHasMounted(true);
    }, []);

    useEffect(() => {
        if (!hasMounted) return;

        let video = null;
        let videoReady = false;
        const wid = 640;
        const hei = 520;

        // another way to write "async function loadP5() {}"
        const loadP5 = async () => {
            const p5 = (await import('p5')).default;

            const sketch = (p) => {
                // add async
                p.setup = async () => {
                    p.createCanvas(wid, hei);
                    // initVideo();
                    video = p.createCapture(p.VIDEO, () => {
                        // prevent calling p5 functions before video captured
                        videoReady = true;
                        console.log('video ready');
                    });
                    video.size(wid, hei);
                    video.hide();
                };

                p.draw = () => {

                    p.background(220);
                    p.image(video, 0, 0, wid, hei);
                }
            }

            if (sketchRef.current) p5InstanceRef.current = new p5(sketch, sketchRef.current);
        }

        loadP5();

        return () => {
            p5InstanceRef.current?.remove();
        };
        }, [hasMounted]);

    // ensure the DOM is rendered only on the client
    if (!hasMounted) return (
        <div>Loading...</div>
    )

    return (
            <div ref={sketchRef}/>
    )
}

export default P5WebcamDraw
