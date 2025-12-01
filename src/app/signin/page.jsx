"use client";
import { useState } from 'react';
import Link from 'next/link';
import { FiSend, FiEye, FiEyeOff } from 'react-icons/fi';
import backgroundImage from '../../assets/trophy.webp';
import amdimage from '../../assets/amd.png';
import Swal from 'sweetalert2';

const Toast = Swal.mixin({
    toast: true,
    position: 'top',
    showConfirmButton: false,
    timer: 3000,
    timerProgressBar: true,
    didOpen: (toast) => {
        toast.onmouseenter = Swal.stopTimer;
        toast.onmouseleave = Swal.resumeTimer;
    }
});

export default function LoginPage() {
    const [showPassword, setShowPassword] = useState(false);
    const [mobile, setMobile] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    // MAIN SIGNIN FUNCTION
    const handleSignIn = async (e) => {
        e.preventDefault();
        setLoading(true);
        
        // check mobile number format
        const mobileRegex = /^01[3-9][0-9]{8}$/;
        if (!mobileRegex.test(mobile)) {
            Toast.fire({
                icon: "error",
                title: "সঠিক মোবাইল নম্বর দিন!"
            });
            setLoading(false);
            return;
        }

        try {
            const res = await fetch("/api/auth/signin", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({ mobile, password }),
            });

            const data = await res.json();

            if (!res.ok) {
                Toast.fire({
                    icon: 'error',
                    title: data.error || "সঠিক তথ্য দিন!"
                });
                setLoading(false);
                return;
            }

            Toast.fire({
                icon: 'success',
                title: 'সফলভাবে লগইন হয়েছে!'
            });

            setTimeout(() => {
                window.location.href = "/dashboard";
            }, 900);

        } catch (err) {
            Toast.fire({
                icon: 'error',
                title: 'নেটওয়ার্ক সমস্যা!'
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div 
            className="min-h-screen max-w-lg mx-auto flex items-center justify-center p-4 bg-cover bg-center" 
            style={{ backgroundImage: `url(${backgroundImage.src})` }}
        >
            <div className="w-full max-w-sm bg-black/50 backdrop-blur-md rounded-2xl p-8 space-y-8 shadow-lg border border-white/20">
                
                {/* Logo + Title */}
                <div className="text-center">
                    <img src={amdimage.src} alt="AMD image" className="w-40 mx-auto -mt-11" />
                    <h1 className="text-4xl font-bold text-white">সাইন ইন</h1>
                </div>

                {/* FORM */}
                <form onSubmit={handleSignIn} className="space-y-6">

                    {/* Mobile */}
                    <div className="relative">
                        <input
                            id="mobile"
                            type="text"
                            value={mobile}
                            onChange={(e) => setMobile(e.target.value)}
                            className="block px-4 py-3 w-full text-white bg-transparent rounded-md border border-white/30 appearance-none focus:outline-none focus:ring-2 focus:ring-green-400 peer"
                            placeholder=" "
                        />
                        <label
                            htmlFor="mobile"
                            className="absolute text-gray-300 duration-300 transform 
                            -translate-y-4 scale-75 top-2 z-10 origin-[0] 
                              pl-2 
                            peer-placeholder-shown:scale-100
                            peer-placeholder-shown:top-1/2 peer-focus:top-2 
                            peer-focus:scale-75 start-4"
                        >
                            মোবাইল নম্বর
                        </label>
                    </div>

                    {/* Password */}
                    <div className="relative">
                        <input
                            id="password"
                            type={showPassword ? "text" : "password"}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="block px-3 py-3 w-full text-white bg-transparent rounded-md border border-white/30 appearance-none focus:outline-none focus:ring-2 focus:ring-green-400 peer"
                            placeholder=" "
                        />
                        <label
                            htmlFor="password"
                            className="absolute text-gray-300 duration-300 transform 
                            -translate-y-4 scale-75 top-2 z-10 origin-[0] 
                             pl-2 
                            peer-placeholder-shown:scale-100
                            peer-placeholder-shown:top-1/2 peer-focus:top-2 
                            peer-focus:scale-75 start-4"
                        >
                            পাসওয়ার্ড
                        </label>

                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute inset-y-0 right-0 flex items-center px-4 text-gray-300 hover:text-white"
                        >
                            {showPassword ? <FiEyeOff /> : <FiEye />}
                        </button>
                    </div>

                    {/* LOGIN BUTTON */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-green-500 text-white font-bold py-3.5 rounded-xl 
                        shadow-md transform active:translate-y-1 active:shadow-none 
                        border-b-4 border-green-700 active:border-b-0 flex 
                        items-center justify-center transition-all disabled:opacity-50"
                    >
                        {loading ? "লোড হচ্ছে..." : <FiSend size={20} />}
                    </button>
                </form>

                {/* Bottom Link */}
                <div className="text-center">
                    <Link 
                        href="/signup" 
                        className="text-white hover:text-green-300 font-medium underline"
                    >
                        সাইন আপ
                    </Link>
                </div>

            </div>
        </div>
    );
}
