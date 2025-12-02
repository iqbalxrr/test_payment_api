
"use client"; 
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FiHome, FiBox, FiUsers, FiUser } from 'react-icons/fi';

const NavberBottom = () => {
    const pathname = usePathname(); 

    const navItems = [
        { href: "/", label: "হোম", icon: FiHome },
        { href: "/packages", label: "পণ্য", icon: FiBox },
        { href: "/team", label: "টিম", icon: FiUsers },
        { href: "/my-profile", label: "আমার", icon: FiUser },
    ];

    return (
        <footer className="fixed bottom-0 left-0 right-0 bg-gray-900/80 backdrop-blur-sm p-4 shadow-[0_-5px_15px_-5px_rgba(0,0,0,0.3)] z-50 max-w-lg mx-auto">
            <nav className="flex justify-around">
                {navItems.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                        <Link key={item.href} href={item.href} className={`flex flex-col items-center transition-colors ${isActive ? 'text-green-400' : 'text-gray-400 hover:text-white'}`}>
                            <item.icon size={30} />
                            <span className="text-xs mt-1">{item.label}</span>
                        </Link>
                    );
                })}
            </nav>
        </footer>
    );
};

export default NavberBottom;