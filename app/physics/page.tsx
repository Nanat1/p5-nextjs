'use client';

import Link from "next/link";
import P5PhysicsDraw from "@/components/P5PhysicsDraw";

export default function CameraDemo() {
    return (
        <div className="container mx-auto bg-[#cccccc] w-dvw">
            <li>
                <Link href='/'>Mouse Demo</Link>
            </li>
            <li>
                <Link href='/camera'>Camera Demo</Link>
            </li>
            <P5PhysicsDraw/>
            <br/>
        </div>
    )
}