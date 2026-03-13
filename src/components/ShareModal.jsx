"use client";

import { useState } from 'react';
import { FiX, FiCopy, FiCheck } from 'react-icons/fi';
import { BiShareAlt } from 'react-icons/bi';
import QRCode from 'qrcode';
import { useEffect } from 'react';
import Image from 'next/image';

const ShareModal = ({ isOpen, onClose, referralLink ,referCode }) => {
    const [copied, setCopied] = useState(false);
    const [qrCodeUrl, setQrCodeUrl] = useState('');

    // Generate QR Code
    useEffect(() => {
        if (referralLink) {
            QRCode.toDataURL(referralLink, {
                width: 150,
                margin: 2,
                color: {
                    dark: '#000000',
                    light: '#FFFFFF'
                }
            }).then(url => {
                setQrCodeUrl(url);
            });
        }
    }, [referralLink]);

    const handleCopy = () => {
        navigator.clipboard.writeText(referralLink);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 max-w-lg mx-auto z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fadeIn">
            <div className="relative w-full max-w-md bg-gradient-to-br from-blue-50 via-white to-green-50 rounded-3xl shadow-2xl overflow-hidden animate-slideUp">
                
                {/* Close Button */}
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 z-10 p-2 bg-white/80 hover:bg-white rounded-full shadow-md transition-all duration-300 hover:scale-110"
                >
                    <FiX size={20} className="text-gray-700" />
                </button>

                {/* Decorative Icon */}
                <div className="absolute top-6 right-16 w-20 h-20 bg-gradient-to-br from-blue-400 to-cyan-400 rounded-full flex items-center justify-center shadow-lg animate-float">
                    <BiShareAlt size={36} className="text-white" />
                </div>

                {/* Content */}
                <div className="p-6 pt-8">
                    
                    {/* Header */}
                    <div className="mb-6">
                        <h2 className="text-2xl font-black text-gray-800 mb-2">Share Rule</h2>
                        <div className="space-y-1 text-sm">
                            <p className="text-blue-600 font-bold">রেফারেল লভ্যাংশ হার</p>
                            <p className="text-blue-700 font-semibold">সরাসরি আমন্ত্রণ (ধাপ ১): 20%</p>
                            <p className="text-blue-600 font-semibold">টিম সংযুক্তি (ধাপ ২): 2%</p>
                            <p className="text-blue-600 font-semibold">টিম সংযুক্তি (ধাপ ৩): 1%</p>
                            <p className="text-blue-600 font-semibold">টিম সংযুক্তি (ধাপ ৪): 1%</p>
                            <p className="text-blue-600 font-semibold">টিম সংযুক্তি (ধাপ ৫): 1%</p>
                        </div>
                    </div>

                    {/* Referral Link Section */}
                    <div className="mb-6">
                        <div className="flex flex-row items-center gap-2 bg-white rounded-xl p-3 shadow-md border border-gray-200">
                            <div className="flex items-center gap-2 flex-1 min-w-0">
                                <p className="text-sm font-bold text-gray-700 whitespace-nowrap">আমন্ত্রণ কোড:</p>
                                <input
                                    type="text"
                                    value={referCode}
                                    readOnly
                                    className="text-xl font-bold text-orange-500 bg-transparent outline-none w-full"
                                />
                            </div>
                            <button
                                onClick={handleCopy}
                                className="px-3 sm:px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white font-bold rounded-lg shadow-md transition-all duration-300 hover:scale-105 flex items-center justify-center gap-1.5 whitespace-nowrap text-xs sm:text-sm"
                            >
                                {copied ? (
                                    <>
                                        <FiCheck size={14} />
                                        <span className="hidden xs:inline">কপি হয়েছে</span>
                                    </>
                                ) : (
                                    <>
                                        <FiCopy size={14} />
                                        <span className="hidden xs:inline">কপি</span>
                                    </>
                                )}
                            </button>
                        </div>
                    </div>

                    {/* QR Code Section */}
                    <div className="bg-white rounded-2xl p-6 shadow-md border border-gray-200">
                        <p className="text-sm font-bold text-gray-700 mb-4">এখন বন্ধুদের সাথে শেয়ার করুন</p>
                        
                        <div className="flex items-start gap-4">
                            {/* QR Code */}
                            {qrCodeUrl && (
                                <div className="bg-white p-2 rounded-lg border-2 border-gray-300 shadow-sm">
                                    <Image src={qrCodeUrl} alt="QR Code" width={96} height={96} className="w-24 h-24" />
                                </div>
                            )}
                            
                            {/* Instructions */}
                            <div className="flex-1">
                                <p className="text-blue-500 font-bold text-sm mb-1">দি এস QR কোড</p>
                                <p className="text-blue-600 text-xs leading-relaxed">
                                    ডাউনলোড করুন নীচের
                                    <br />
                                    দিয়ে।
                                </p>
                            </div>
                        </div>
                    </div>

                </div>

                {/* Decorative Bottom Wave */}
                <div className="absolute bottom-0 left-0 right-0 h-2 bg-gradient-to-r from-blue-400 via-cyan-400 to-green-400"></div>
            </div>

            <style jsx>{`
                @keyframes fadeIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
                @keyframes slideUp {
                    from { 
                        opacity: 0;
                        transform: translateY(20px);
                    }
                    to { 
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
                @keyframes float {
                    0%, 100% { transform: translateY(0px); }
                    50% { transform: translateY(-10px); }
                }
                .animate-fadeIn {
                    animation: fadeIn 0.3s ease-out;
                }
                .animate-slideUp {
                    animation: slideUp 0.4s ease-out;
                }
                .animate-float {
                    animation: float 3s ease-in-out infinite;
                }
            `}</style>
        </div>
    );
};

export default ShareModal;
