
"use client"; 
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FiHome, FiBox, FiUsers, FiUser, FiFileText } from 'react-icons/fi';

const NavberBottom = () => {
    const pathname = usePathname(); 

    const navItems = [
        { href: "/", label: "হোম", icon: FiHome },
        { href: "/team", label: "টিম", icon: FiUsers },
        { href: "/my-order", label: "রেকর্ডস", icon: FiFileText },
        { href: "/my-profile", label: "আমার", icon: FiUser },
    ];

    return (
        <footer className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-md p-3 border-t border-gray-100 shadow-[0_-5px_20px_rgba(74,144,226,0.1)] z-50 max-w-lg mx-auto">
            <nav className="flex justify-around items-center">
                {navItems.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                        <Link key={item.href} href={item.href} className={`flex flex-col items-center transition-all duration-300 ${isActive ? 'text-[#4A90E2] scale-110' : 'text-slate-400 hover:text-[#4A90E2]'}`}>
                            <div className={`p-1.5 rounded-xl transition-colors ${isActive ? 'bg-blue-50' : ''}`}>
                                <item.icon size={24} strokeWidth={isActive ? 3 : 2} />
                            </div>
                            <span className={`text-[10px] mt-1 font-bold ${isActive ? 'text-[#4A90E2]' : 'text-slate-400'}`}>
                                {item.label}
                            </span>
                        </Link>
                    );
                })}
            </nav>
        </footer>
    );
};

export default NavberBottom;