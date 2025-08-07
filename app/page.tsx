'use client';

import Link from "next/link";
import P5MouseDraw from "@/components/P5MouseDraw";

export default function Home() {
  return (
      <div className="container mx-auto bg-[#cccccc] w-dvw">
          <li>
              <Link href="/camera">Camera Demo</Link>
          </li>
          <li>
              <Link href='/physics'>Physics Demo</Link>
          </li>
          <P5MouseDraw/>
          <br/>
      </div>
  )
}