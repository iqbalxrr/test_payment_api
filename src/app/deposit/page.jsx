"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import Swal from "sweetalert2";   // <<-- ADD

// SweetAlert2 Toast
const Toast = Swal.mixin({
  toast: true,
  position: "top",
  showConfirmButton: false,
  timer: 3000,
  timerProgressBar: true,
  didOpen: (toast) => {
    toast.onmouseenter = Swal.stopTimer;
    toast.onmouseleave = Swal.resumeTimer;
  },
});

const DepositPage = () => {
  const search = useSearchParams();

  const packageId = search.get("packageId");
  const amount = search.get("amount");

  const [paymentInfo, setPaymentInfo] = useState({});
  const [paymentMethod, setPaymentMethod] = useState("bKash");
  const [trxId, setTrxId] = useState("");

  useEffect(() => {
    const loadPayment = async () => {
      try {
        const res = await fetch("/api/admin/payment-methods");
        const data = await res.json();

        console.log("Payment Methods Data:", data);

        if (data.ok) {
          setPaymentInfo({
            bKash: {
              name: "bKash",
              number: data.data?.bKash?.number,
              logo: "/bakash.webp",
            },
            Nagad: {
              name: "Nagad",
              number: data.data?.nagad?.number,
              logo: "/nagad.webp",
            },
          });
        }
      } catch (error) {
        console.error("Payment Fetch Error:", error);
      }
    };

    loadPayment();
  }, []);

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    Toast.fire({
      icon: "success",
      title: "নম্বর কপি হয়েছে!",
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!trxId) {
      Toast.fire({
        icon: "error",
        title: "TrxID অবশ্যই দিতে হবে!",
      });
      return;
    }

    const res = await fetch("/api/deposit/request", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        method: paymentMethod,
        trxId,
        amount: Number(amount),
        packageId,
      }),
    });

    const data = await res.json();

    if (data.ok) {
      Toast.fire({
        icon: "success",
        title: "Deposit Request Submitted!",
      });

      setTimeout(() => {
        window.location.href = "/packages";
      }, 800);
    } else {
      Toast.fire({
        icon: "error",
        title: data.error || "Something went wrong!",
      });
    }
  };

  return (
    <div className="max-w-lg mx-auto pb-20">
      <header className="bg-[#00734A] text-center py-16 space-y-8">
        <p className="text-sm text-green-100">অর্ডার আইডি: {packageId}</p>
        <p className="text-4xl font-bold mt-2">৳ {amount || "00"}.00</p>
      </header>

      <main className="p-4 space-y-6 bg-[#F3F3F3] text-black -mt-5 rounded-t-3xl">
        <div className="rounded-2xl p-6 space-y-2 mb-0">
          {/* Payment Channel Header */}
          <div className="flex justify-between items-center">
            <h2 className=" text-md font-semibold">পেমেন্ট চ্যানেল</h2>
            <div className="text-sm border px-1 bg-[#E7E7E7] border-white rounded-full">
              <button className="px-2 py-1 text-green-800 border-r border-r-gray-300">
                বাং
              </button>
              <button className="py-1 px-2 text-gray-400">EN</button>
            </div>
          </div>

          {/* Payment Method Tabs */}
          <div className="flex p-1 rounded-xl ">
            {Object.keys(paymentInfo).map((key) => (
              <button
                key={key}
                onClick={() => setPaymentMethod(key)}
                className={`w-full py-4 text-sm bg-white font-semibold rounded-lg flex items-center justify-center gap-2 transition-all duration-300 ${
                  paymentMethod === key ? "border border-green-700" : ""
                }`}
              >
                <span
                  className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                    paymentMethod === key
                      ? "border-green-700"
                      : "border-gray-500"
                  }`}
                >
                  {paymentMethod === key && (
                    <span className="w-2 h-2 bg-green-700 rounded-full"></span>
                  )}
                </span>

                <Image
                  src={paymentInfo[key].logo}
                  alt={paymentInfo[key].name}
                  width={36}
                  height={20}
                  className="rounded-lg"
                />
                {paymentInfo[key].name}
              </button>
            ))}
          </div>

          {/* Instruction Bar */}
          <div className="text-sm font-semibold text-center p-3 rounded-lg flex justify-between items-center">
            <span>শুধু ২টি ধাপে, পেমেন্ট সম্পন্ন করুন।</span>
            <a
              href="#"
              className="text-[#E65B1E] flex items-center bg-[#E8E8E8] px-4 py-2 rounded-2xl text-xs"
            >
              <span>বিস্তারিত ব্যাখ্যা</span>
              <img src="/33.png" alt="" />
            </a>
          </div>

          {/* Step 1 */}
          <div className="space-y-6 p-4 rounded-2xl bg-white">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="bg-green-100 border border-green-800 text-green-800 w-6 h-6 rounded-full flex items-center justify-center font-bold">
                  1
                </span>
                <h2 className="text-base">
                  এই {paymentMethod} নাম্বার শুধুমাত্র ক্যাশআউট গ্রহণ করা হয়
                </h2>
              </div>

              <div className="px-7 space-y-3">
                <div className="p-3 border border-gray-200 rounded-lg flex justify-between items-center">
                  <div className="flex gap-3 items-center">
                    <img src="/11.png" alt="" className="w-10" />
                    <div>
                      <p className="text-xs text-gray-400">Wallet No*</p>
                      <p className="text-xl font-semibold tracking-wider">
                        {paymentInfo[paymentMethod]?.number}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() =>
                      copyToClipboard(paymentInfo[paymentMethod]?.number)
                    }
                    className="bg-[#156E32] hover:bg-green-700 px-2 py-1.5 rounded-lg text-white"
                  >
                    <span>কপি</span>
                  </button>
                </div>

                <div className="text-center flex gap-2 bg-[#FCF2F1] p-4 rounded-lg">
                  <img src="/sprites2.png" alt="" />
                  <p className="text-[#FF6771] font-semibold text-sm">
                    ক্যাশ আউট দিয়ে পরিশোধ করুন
                  </p>
                </div>
              </div>
            </div>

            {/* Step 2 */}
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="bg-green-100 border border-green-800 text-green-800 w-6 h-6 rounded-full flex items-center justify-center font-bold">
                  2
                </span>
                <h2 className="text-md font-semibold">
                  ক্যাশআউটের TrxID নাম্বার লিখুন (প্রয়োজন)
                </h2>
              </div>

              <input
                type="text"
                value={trxId}
                onChange={(e) => setTrxId(e.target.value)}
                placeholder="TrxID অবশ্যই প্রদান করতে হবে!"
                className="w-full bg-[#F9FAF9] text-[#9D9DA8] placeholder-[#9D9DA8] px-4 py-3 rounded-md border border-green-800 focus:outline-none"
              />

              <button
                type="submit"
                disabled={trxId.length === 0}
                className={`w-full text-white font-bold py-4 rounded-lg transition-colors ${
                  trxId.length === 0
                    ? "bg-[#DEDEDE] cursor-not-allowed"
                    : "bg-[#016647]"
                }`}
              >
                জমা দিন
              </button>
            </form>
          </div>
        </div>

        {/* Footer */}
        <div className="rounded-2xl px-2 text-[#9D9DA8] text-sm space-y-3">
          <p>
            ১. বিকাশ বা নগদ আইকনে ক্লিক করুন অ্যাকাউন্টটি পেতে। অনুগ্রহ করে সঠিক
            অর্ডার অ্যামাউন্টটি নির্বাচিত অ্যাকাউন্টে পরিশোধ করুন।
          </p>
          <p>
            ২. একই অ্যাকাউন্টের সাথে একাধিক ওয়ালেট রেজিস্টার থাকতে পারে, অনুগ্রহ
            করে অন্য কোনো ওয়ালেটে টাকা ট্রান্সফার করবেন না।
          </p>
          <p className="font-semibold">
            গুরুত্বপূর্ণ: ভুল নাম্বারে পাঠানো হলে সেই টাকা আপনার অ্যাকাউন্টে জমা
            হবে না।
          </p>
        </div>
      </main>
    </div>
  );
};

export default DepositPage;
