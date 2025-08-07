'use client';

import Link from "next/link";
import PreventSSR from "@/components/PreventSSR";
import P5WebcamDraw from "@/components/P5WebcamDraw";

export default function CameraDemo() {
    return (
        <div className="container mx-auto bg-[#cccccc] w-dvw">
            <li>
                <Link href='/'>Mouse Demo</Link>
            </li>
            <li>
                <Link href='/physics'>Physics Demo</Link>
            </li>
            <PreventSSR>
                <P5WebcamDraw/>
            </PreventSSR>
            <br/>
        </div>
    )
}