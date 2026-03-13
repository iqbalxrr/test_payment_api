
"use client";
import React from 'react';
import Image from 'next/image';

const NavberTop = () => {
    return (
        <div className="w-full max-w-lg mx-auto relative">
            {/* Header */}
            <header className="sticky top-0 z-50 pt-2 bg-blue-800/80 backdrop-blur-sm text-center shadow-lg">
                <Image src="/amd.png" alt="Aramco Logo" width={120} height={40} className="mx-auto" />
            </header>
        </div>
    );
};

export default NavberTop;