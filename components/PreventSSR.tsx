'use client';

import React, { useState, useEffect } from 'react';

export default function NoSSR({ children }: { children: React.ReactNode }) {
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
        setIsClient(true);
    }, []);

    if (!isClient) return null;

    return <>{children}</>;
}