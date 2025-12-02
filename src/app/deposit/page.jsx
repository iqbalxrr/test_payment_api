// File Location: app/deposit/page.jsx

"use client";
import { useState } from 'react';
import { FiClipboard, FiAlertCircle } from 'react-icons/fi';
import Image from 'next/image';

const DepositPage = () => {
    const [paymentMethod, setPaymentMethod] = useState('bKash');
    const [trxId, setTrxId] = useState('');

    const paymentInfo = {
        bKash: { name: 'bKash', number: '01719688502', logo: '/bakash.jpg' },
        Nagad: { name: 'Nagad', number: '01812345678', logo: '/nagad.jpg' }
    };
    
    const orderDetails = {
        orderId: '823513593219076730',
        amount: 750.00
    };

    const copyToClipboard = (text) => {
        navigator.clipboard.writeText(text);
        alert('নম্বর কপি হয়েছে!');
    };
    
    const handleSubmit = (e) => {
        e.preventDefault();
        if (!trxId) {
            alert('TrxID অবশ্যই প্রদান করতে হবে!');
            return;
        }
        console.log({ paymentMethod, trxId, orderId: orderDetails.orderId, amount: orderDetails.amount });
    };

    return (
        <div className=" max-w-lg mx-auto  pb-20"> 
            
            <header className="bg-[#00734A] text-center py-16 space-y-8 ">
                <p className="text-sm text-green-100">অর্ডার আইডি: {orderDetails.orderId}</p>
                <p className="text-4xl font-bold mt-2">৳  {orderDetails.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</p>
            </header>
            
            <main className="p-4 space-y-6 bg-[#F3F3F3] text-black -mt-5 rounded-t-3xl">
                <div className=" rounded-2xl p-6 space-y-6">
                    {/* Payment Channel Header */}
                    <div className="flex justify-between items-center">
                        <h2 className="font-semibold">পেমেন্ট চ্যানেল</h2>
                        <div className="text-sm border px-1 bg-[#E7E7E7] border-white rounded-full">
                            <button className=" px-2 py-1   text-green-900 border-r border-r-gray-300">বাং</button>
                            <button className="py-1 px-2 text-gray-400">EN</button>
                        </div>
                    </div>
                    
                    {/* Payment Method Tabs */}
                    <div className="flex  p-1 rounded-xl ">
                        {Object.keys(paymentInfo).map(key => (
                            <button
                                key={key}
                                onClick={() => setPaymentMethod(key)}
                                className={`w-full py-6 text-sm bg-white font-semibold rounded-lg flex items-center justify-center  transition-all duration-300 ${
                                    paymentMethod === key ? ' border border-green-700  ' : ''
                                }`}
                            >
                                <span className={`w-4 h-4 rounded-full border-2 flex items-center justify-center mr-1 ${paymentMethod === key ? 'border-green-700' : 'border-gray-500'}`}>
                                    {paymentMethod === key && <span className="w-2 h-2 bg-green-700 rounded-full"></span>}
                                </span>
                                <Image src={paymentInfo[key].logo} alt={paymentInfo[key].name} width={20} height={20} />
                                {paymentInfo[key].name}
                            </button>
                        ))}
                    </div>

                    {/* Instruction Bar */}
                    <div className="text-sm font-bold text-center  p-3 rounded-lg flex justify-between items-center">
                        <span>শুধু ২টি ধাপে, পেমেন্ট সম্পন্ন করুন।</span>
                        <a href="#" className="text-[#E65B1E] bg-[#E8E8E8] px-4 py-2 rounded-2xl text-xs">বিস্তারিত ব্যাখ্যা </a>
                    </div>
                    
                    {/* Step 1 */}
                    <div className="space-y-3">
                        <div className="flex items-center gap-2">
                            <span className="bg-green-600 text-white w-6 h-6 rounded-full flex items-center justify-center font-bold">1</span>
                            <h2 className="text-md font-semibold">এই {paymentMethod} নাম্বার শুধুমাত্র ক্যাশআউট গ্রহণ করা হয়</h2>
                        </div>
                        <div className="bg-gray-900/50 p-4 rounded-lg flex justify-between items-center">
                            <div>
                                <p className="text-xs text-gray-400">Wallet No*</p>
                                <p className="text-xl font-mono tracking-wider">{paymentInfo[paymentMethod].number}</p>
                            </div>
                            <button onClick={() => copyToClipboard(paymentInfo[paymentMethod].number)} className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded-lg flex items-center gap-2">
                                <FiClipboard />
                                <span>কপি</span>
                            </button>
                        </div>
                        <div className="text-center bg-gray-900/50 p-2 rounded-lg">
                            <p className="text-green-400 font-semibold text-sm">ক্যাশ আউট দিয়ে পরিশোধ করুন</p>
                        </div>
                    </div>

                    {/* Step 2 Form */}
                    <form onSubmit={handleSubmit} className="space-y-3 border-t border-gray-700 pt-6">
                        <div className="flex items-center gap-2">
                            <span className="bg-green-600 text-white w-6 h-6 rounded-full flex items-center justify-center font-bold">2</span>
                            <h2 className="text-md font-semibold">ক্যাশআউটের TrxID নাম্বার লিখুন (প্রয়োজন)</h2>
                        </div>
                        <div className="relative">
                            <input
                                type="text"
                                value={trxId}
                                onChange={(e) => setTrxId(e.target.value)}
                                placeholder="TrxID অবশ্যই প্রদান করতে হবে!"
                                className="w-full bg-gray-900/50 text-white placeholder-gray-500 px-4 py-3 rounded-md border border-white/30 focus:outline-none focus:ring-2 focus:ring-green-400"
                            />
                        </div>
                        <button type="submit" className="w-full bg-slate-700 hover:bg-slate-600 font-bold py-3 rounded-lg transition-colors">
                            জমা দিন
                        </button>
                    </form>
                </div>

                {/* <<<--- Instructions সেকশনটি এখানে সম্পূর্ণ পরিবর্তন করা হয়েছে ---<<< */}
                <div className="bg-slate-800 rounded-2xl p-6 text-gray-300 text-sm space-y-3">
                    <p>১. বিকাশ বা নগদ আইকনে ক্লিক করুন অ্যাকাউন্টটি পেতে। অনুগ্রহ করে সঠিক অর্ডার অ্যামাউন্টটি নির্বাচিত অ্যাকাউন্টে পরিশোধ করুন।</p>
                    <p>২. একই অ্যাকাউন্টের সাথে একাধিক ওয়ালেট রেজিস্টার থাকতে পারে, অনুগ্রহ করে অন্য কোনো ওয়ালেটে টাকা ট্রান্সফার করবেন না।</p>
                    <div className="flex items-start gap-2 pt-2 border-t border-gray-700">
                        <FiAlertCircle className="text-yellow-400 mt-1 flex-shrink-0" size={16} />
                        <p className="font-semibold text-yellow-400">গুরুত্বপূর্ণ স্মরণিকা: আপনি যদি ভিন্ন কোনো ওয়ালেটে টাকা ট্রান্সফার করেন, তাহলে সেই টাকা আপনার অ্যাকাউন্টে জমা হবে না।</p>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default DepositPage;