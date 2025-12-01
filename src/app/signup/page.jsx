"use client";
import { useState, useEffect } from 'react';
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

const generateCaptcha = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let captcha = '';
    for (let i = 0; i < 4; i++) {
        captcha += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return captcha;
};

export default function SignUpPage() {

    const [showPassword, setShowPassword] = useState(false);
    const [mobile, setMobile] = useState('');
    const [captchaInput, setCaptchaInput] = useState('');
    const [password, setPassword] = useState('');
    const [referCode, setReferCode] = useState('');
    const [captchaText, setCaptchaText] = useState('');
    const [loading, setLoading] = useState(false);

    // Auto-generate captcha on first load
    useEffect(() => {
        setCaptchaText(generateCaptcha());
    }, []);

    // 👉 MAIN SIGNUP HANDLER
    const handleSignUp = async (e) => {
        e.preventDefault();

         // -----------------------------------------
        // 2️⃣ FIELD CHECK
        // -----------------------------------------
        if (!mobile || !password) {
            Toast.fire({
                icon: "error",
                title: "মোবাইল এবং পাসওয়ার্ড প্রয়োজন!"
            });
            return;
        }
        
        // check mobile number format
        const mobileRegex = /^01[3-9][0-9]{8}$/;
        if (!mobileRegex.test(mobile)) {
            Toast.fire({
                icon: "error",
                title: "সঠিক মোবাইল নম্বর দিন!"
            });
            return;
        }

        // -----------------------------------------
        // 1️⃣ CAPTCHA CHECK
        // -----------------------------------------
        if (captchaInput.toLowerCase() !== captchaText.toLowerCase()) {
            Toast.fire({
                icon: 'error',
                title: 'ভুল ক্যাপচা কোড!'
            });

            setCaptchaText(generateCaptcha());
            setCaptchaInput('');
            return;
        }

        
        // -----------------------------------------
        // 3️⃣ API CALL TO BACKEND
        // -----------------------------------------
        setLoading(true);

        try {
            const res = await fetch("/api/auth/signup", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({ mobile, password, referCode }),
            });

            const data = await res.json();

            if (!res.ok) {
                Toast.fire({
                    icon: "error",
                    title: data.error || "সাইন আপ ব্যর্থ!"
                });
            } else {
                Toast.fire({
                    icon: "success",
                    title: "সাইন আপ সম্পূর্ণ!"
                });

                // 🔥 Cookie backend থেকে আসবে → redirect
                setTimeout(() => {
                    window.location.href = "/dashboard";
                }, 800);
            }

        } catch (error) {
            Toast.fire({
                icon: "error",
                title: "নেটওয়ার্ক বা সার্ভার সমস্যা!"
            });

        } finally {
            setLoading(false);
        }
    };

    const captchaStyles = [
        { transform: 'rotate(-5deg) translateY(-2px)', color: '#60a5fa', shadow: '0 0 5px #60a5fa' },
        { transform: 'rotate(3deg) translateY(2px)', color: '#f87171', shadow: '0 0 5px #f87171' },
        { transform: 'rotate(-4deg) translateY(-1px)', color: '#c084fc', shadow: '0 0 5px #c084fc' },
        { transform: 'rotate(6deg) translateY(1px)', color: '#4ade80', shadow: '0 0 5px #4ade80' },
    ];

    return (
        <div
            className="min-h-screen flex items-center justify-center p-4 bg-cover bg-center max-w-lg mx-auto"
            style={{ backgroundImage: `url(${backgroundImage.src})` }}
        >
            <div className="w-full max-w-sm bg-black/50 backdrop-blur-md rounded-2xl p-8 space-y-8 shadow-lg border border-white/20">
                
                {/* Logo / Title */}
                <div className="text-center">
                    <img src={amdimage.src} alt="AMD image" className="w-40 mx-auto -mt-11" />
                    <h1 className="text-4xl font-bold text-white">সাইন আপ</h1>
                </div>

                {/* FORM START */}
                <form onSubmit={handleSignUp} className="space-y-6">

                    {/* Mobile Number */}
                    <div className="relative">
                        <input
                            id="mobile"
                            type="text"
                            value={mobile}
                            onChange={(e) => setMobile(e.target.value)}
                            className="block px-4 py-3 w-full text-white bg-transparent rounded-md border border-white/30 focus:outline-none focus:ring-2 focus:ring-green-400 peer"
                            placeholder=" "
                        />
                        <label htmlFor="mobile" className="absolute text-gray-300 duration-300 transform -translate-y-4 scale-75 top-2 z-10 pl-2 bg-transparent peer-focus:text-green-300 peer-placeholder-shown:scale-100 peer-placeholder-shown:top-1/2 peer-focus:top-2 peer-focus:scale-75">
                            মোবাইল নম্বর
                        </label>
                    </div>

                    {/* Captcha Input */}
                    <div className="flex gap-4">
                        <div className="relative flex-grow">
                            <input
                                id="captcha"
                                type="text"
                                value={captchaInput}
                                onChange={(e) => setCaptchaInput(e.target.value)}
                                className="block px-4 py-3 w-full text-white bg-transparent rounded-md border border-white/30 peer focus:outline-none focus:ring-2 focus:ring-green-400"
                                placeholder=" "
                            />
                            <label htmlFor="captcha" className="absolute text-gray-300 pl-2 duration-300 transform -translate-y-4 scale-75 top-2 z-10 peer-focus:text-green-300 peer-placeholder-shown:scale-100 peer-placeholder-shown:top-1/2 peer-focus:top-2 peer-focus:scale-75">
                                ক্যাপচা লিখুন
                            </label>
                        </div>

                        {/* Captcha Box */}
                        <div className="bg-gray-800/50 border border-gray-600 px-4 h-[52px] rounded-md flex items-center justify-center select-none space-x-1">
                            {captchaText.split('').map((char, i) => (
                                <span
                                    key={i}
                                    className="font-bold text-2xl"
                                    style={{ display: 'inline-block', ...captchaStyles[i % captchaStyles.length] }}
                                >
                                    {char}
                                </span>
                            ))}
                        </div>
                    </div>

                    {/* Password */}
                    <div className="relative">
                        <input
                            id="password"
                            type={showPassword ? "text" : "password"}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="block px-4 py-3 w-full text-white bg-transparent rounded-md border border-white/30 peer focus:ring-2 focus:ring-green-400"
                            placeholder=" "
                        />
                        <label htmlFor="password" className="absolute pl-2 text-gray-300 duration-300 transform -translate-y-4 scale-75 top-2 z-10 peer-focus:text-green-300 peer-placeholder-shown:scale-100 peer-placeholder-shown:top-1/2 peer-focus:top-2 peer-focus:scale-75">
                            পাসওয়ার্ড
                        </label>

                        {/* Show/Hide Button */}
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute inset-y-0 right-0 pr-4 text-gray-300 hover:text-white"
                        >
                            {showPassword ? <FiEyeOff /> : <FiEye />}
                        </button>
                    </div>

                    {/* Refer Code */}
                    <div className="relative">
                        <input
                            id="referCode"
                            type="text"
                            value={referCode}
                            onChange={(e) => setReferCode(e.target.value)}
                            className="block px-4 py-3 w-full text-white bg-transparent rounded-md border border-white/30 peer focus:ring-2 focus:ring-green-400"
                            placeholder=" "
                        />
                        <label htmlFor="referCode" className="absolute pl-2 text-gray-300 duration-300 transform -translate-y-4 scale-75 top-2 z-10 peer-focus:text-green-300 peer-placeholder-shown:scale-100 peer-placeholder-shown:top-1/2 peer-focus:top-2 peer-focus:scale-75">
                            রেফার কোড
                        </label>
                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        className="w-full bg-green-500 text-white font-bold py-3.5 rounded-xl shadow-md border-b-4 border-green-700 flex items-center justify-center transition-all active:translate-y-1"
                        disabled={loading}
                    >
                        {loading ? "লোড হচ্ছে..." : <FiSend size={20} />}
                    </button>

                </form>

                <div className="text-center">
                    <Link href="/signin" className="text-white hover:text-green-300 font-medium underline">
                        সাইন ইন
                    </Link>
                </div>

            </div>
        </div>
    );
}
