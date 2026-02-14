"use client";

import { useEffect, useState, useMemo } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useQuery, useMutation } from "@tanstack/react-query";
import api from "@/lib/axios";

// --- Translations Object ---
const translations = {
  bn: {
    orderId: "অর্ডার আইডি",
    paymentChannel: "পেমেন্ট চ্যানেল",
    twoStepTitle: "শুধু দুই ধাপে পেমেন্ট সম্পন্ন করুন",
   detailsExplanation: "বিস্তারিত ব্যাখ্যা",
   detailsCollapse: "সংকুচিত করুন",

    // SHOW GUIDE (BN)
    guideStep1Title: (method) =>
      `অ্যাকাউন্ট নম্বর কপি করুন এবং 'ক্যাশ আউট' ব্যবহার করে ${
        method === "Nagad" ? "নগদ" : "বিকাশ"
      }-এ পেমেন্ট করুন।`,
    guideStep2Title: (method) =>
      `${
        method === "Nagad" ? "নগদ" : "বিকাশ"
      }-এর TrxID কপি করুন এবং এই পৃষ্ঠায় ফিরে এসে প্রবেশ করুন।`,
    guideClose: "বন্ধ করুন",

    step1Title: (method) =>
      `এই ${method} নাম্বার শুধুমাত্র ক্যাশআউট গ্রহণ করা হয়`,
    walletNo: "Wallet No*",
    copy: "কপি",
    cashOutInstruction: "ক্যাশ আউট দিয়ে পরিশোধ করুন",
    step2Title: "ক্যাশআউটের TrxID নাম্বার লিখুন (প্রয়োজন)",
    trxIdPlaceholder: "TrxID অবশ্যই প্রদান করতে হবে!",
    submit: "জমা দিন",
    note1:
      "১. বিকাশ বা নগদ আইকনে ক্লিক করুন অ্যাকাউন্টটি পেতে। অনুগ্রহ করে সঠিক অর্ডার অ্যামাউন্টটি নির্বাচিত অ্যাকাউন্টে পরিশোধ করুন।",
    note2:
      "২. একই অ্যাকাউন্টের সাথে একাধিক ওয়ালেট রেজিস্টার থাকতে পারে, অনুগ্রহ করে অন্য কোনো ওয়ালেটে টাকা ট্রান্সফার করবেন না।",
    noteImportant:
      "গুরুত্বপূর্ণ: ভুল নাম্বারে পাঠানো হলে সেই টাকা আপনার অ্যাকাউন্টে জমা হবে না।",
    toastSuccess: "নম্বর কপি হয়েছে!",
    toastTrxIdError: "TrxID অবশ্যই দিতে হবে!",
    toastDepositSuccess: "Deposit Request Submitted!",
    toastError: "Something went wrong!",
  },

  en: {
    orderId: "ORDER ID",
    paymentChannel: "Payment Channel",
    twoStepTitle: "Complete payment in just two steps",
    detailsExplanation: "Details",
   detailsCollapse: "Collapse",

    // SHOW GUIDE (EN)
    guideStep1Title: (method) =>
      `Copy the account number and go to ${
        method === "Nagad" ? "Nagad" : "bKash"
      } to make the payment using 'Cash Out'`,
    guideStep2Title: (method) =>
      `Copy the ${method} TrxID and return to this page to enter it`,
    guideClose: "Close",

    step1Title: (method) => `This ${method} number only accepts Cash Out`,
    walletNo: "Wallet No*",
    copy: "Copy",
    cashOutInstruction: "Pay with Cash Out",
    step2Title: "Enter Cash Out TrxID Number (Required)",
    trxIdPlaceholder: "TrxID must be provided!",
    submit: "Submit",
    note1:
      "1. Click the bKash or Nagad icon to get the account. Please pay the correct order amount to the selected account.",
    note2:
      "2. The same account may have multiple wallets registered, please do not transfer money to any other wallet.",
    noteImportant:
      "Important: If sent to the wrong number, that money will not be credited to your account.",
    toastSuccess: "Number copied!",
    toastTrxIdError: "TrxID must be provided!",
    toastDepositSuccess: "Deposit Request Submitted!",
    toastError: "Something went wrong!",
  },
};

// -----------------------------

import { useCustomAlert } from "@/hooks/useCustomAlert";
import AlertContainer from "@/components/AlertContainer";

function getRandomNumber(arr) {
  if (!Array.isArray(arr) || arr.length === 0) return "";
  return arr[Math.floor(Math.random() * arr.length)];
}

// Fetch payment methods
const fetchPaymentMethods = async () => {
    const response = await api.get("/payment-methods");
    return response.data;
};
// Deposit Mutation
const submitDeposit = async (data) => {
    const response = await api.post("/deposit/request", data);
    return response.data;
};

export default function DepositClient() {
  const search = useSearchParams();
  const packageId = search.get("packageId");
  const amount = search.get("amount");
  const [showGuide, setShowGuide] = useState(false);

  const [paymentMethod, setPaymentMethod] = useState("bKash");
  const [trxId, setTrxId] = useState("");
  const [randomNumber, setRandomNumber] = useState("");
  const [prevPaymentInfo, setPrevPaymentInfo] = useState(null);
  const [language, setLanguage] = useState("bn"); // 'bn' for Bangla, 'en' for English
  const { alerts, removeAlert, success, error } = useCustomAlert();

  const t = translations[language];

  // React Query for payment methods
  const { data: paymentMethodsData } = useQuery({
      queryKey: ["paymentMethods"],
      queryFn: fetchPaymentMethods,
      staleTime: 5 * 60 * 1000 // 5 minutes
  });

  // Derived payment info
  const paymentInfo = useMemo(() => {
    if (paymentMethodsData && paymentMethodsData.ok) {
        return { 
            bKash: {
              name: "bKash",
              numbers: paymentMethodsData.data?.bKash || [],
              logo: "/bakash.webp",
              labelImage: "/label-1.webp",
              guideImage: "/guide-1.webp",
            },
            Nagad: {
              name: "Nagad",
              numbers: paymentMethodsData.data?.nagad || [],
              logo: "/nagad.webp",
              labelImage: "/label-2.webp",
              guideImage: "/guide-2.webp",
            },
          };
    }
    return {};
  }, [paymentMethodsData]);

  // Adjust paymentMethod when paymentInfo changes (Data Loaded/Updated)
  if (paymentInfo !== prevPaymentInfo) {
    setPrevPaymentInfo(paymentInfo);
    
    if (Object.keys(paymentInfo).length > 0) {
        // Check availability of the currently selected method
        const currentMethodHasNumbers = paymentInfo[paymentMethod]?.numbers?.length > 0;

        // If the current method is invalid, try to find a fallback
        if (!currentMethodHasNumbers) {
            const bKashHasNumbers = paymentInfo.bKash?.numbers?.length > 0;
            const nagadHasNumbers = paymentInfo.Nagad?.numbers?.length > 0;

            if (bKashHasNumbers) {
              setPaymentMethod("bKash"); 
            } else if (nagadHasNumbers) {
              setPaymentMethod("Nagad");
            }
        }
    }
  }

  // Mutation
  const mutation = useMutation({
      mutationFn: submitDeposit,
      onSuccess: (data) => {
          if (data.ok) {
              success(t.toastDepositSuccess);
              setTimeout(() => (window.location.href = "/"), 800);
          } else {
             const errorMessage = data.error || t.toastError;
             error(errorMessage);
          }
      },
      onError: (error) => {
          const errorMessage = error.response?.data?.error || t.toastError;
          error(errorMessage);
      }
  });





  // Initial random number + auto change every 5 minutes
  useEffect(() => {
    // Function to set a new random number
    const updateRandomNumber = () => {
      if (paymentInfo[paymentMethod]?.numbers?.length > 0) {
        setRandomNumber(getRandomNumber(paymentInfo[paymentMethod].numbers));
      } else {
        setRandomNumber("");
      }
    };

    // Set initial number immediately
    updateRandomNumber();

    // Set interval to update number every 5 minutes
    const interval = setInterval(updateRandomNumber, 5 * 60 * 1000);

    // Cleanup on unmount or when paymentMethod/paymentInfo changes
    return () => clearInterval(interval);
  }, [paymentMethod, paymentInfo]);

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    success(t.toastSuccess);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!trxId) {
      error(t.toastTrxIdError);
      return;
    }

    mutation.mutate({
        method: paymentMethod,
        trxId,
        amount: Number(amount),
        packageId,
    });
  };

  return (
    <div className="max-w-lg mx-auto pb-20">
      {/* HEADER */}
      <header className="bg-[#00734A] text-center py-16 space-y-8">
        <p className="text-sm text-white font-semibold">
          {t.orderId}: {packageId}
        </p>
        <p className="text-4xl text-white font-bold mt-2">
          ৳ {amount || "00"}.00
        </p>
      </header>

      {/* MAIN BODY */}
      <main className="bg-[#F3F3F3] text-black -mt-5 rounded-t-3xl">
        <div className="rounded-2xl p-7 space-y-2 mb-0 text-start">
          {/* Payment Channel Header */}
          <div className="flex justify-between items-center">
            <h2 className="text-md font-semibold">{t.paymentChannel}</h2>
            <div className="text-sm border px-1 bg-[#E7E7E7] border-white rounded-full">
              <button
                onClick={() => setLanguage("bn")}
                className={`px-2 py-1 border-r border-r-gray-300 ${
                  language === "bn"
                    ? "text-green-800"
                    : "text-gray-400 font-normal"
                }`}
              >
                বাং
              </button>
              <button
                onClick={() => setLanguage("en")}
                className={`py-1 px-2 ${
                  language === "en"
                    ? "text-green-800 font-semibold"
                    : "text-gray-400"
                }`}
              >
                EN
              </button>
            </div>
          </div>

          {/* Payment Method */}
          <div className="flex rounded-xl">
            {Object.keys(paymentInfo).map((key) => {
              const isDisabled = !paymentInfo[key]?.numbers || paymentInfo[key].numbers.length === 0;
              return (
              <button
                key={key}
                onClick={() => !isDisabled && setPaymentMethod(key)}
                disabled={isDisabled}
                className={`w-full py-4 text-sm bg-white font-semibold rounded-lg flex items-center justify-center gap-2 transition-all duration-300 ${
                  paymentMethod === key ? "border border-green-700" : ""
                } ${isDisabled ? "opacity-50 cursor-not-allowed" : ""}`}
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
            );
            })}
          </div>

          <div className="flex justify-between items-start gap-2 py-3">
            <p className="text-[14px] font-semibold">{t.twoStepTitle}</p>
            <button
              onClick={() => setShowGuide(!showGuide)}
              className="text-[10px] text-orange-500 flex items-center  bg-gray-200 px-3 py-1 rounded-full"
            >
              {showGuide ? t.detailsCollapse : t.detailsExplanation}
              <Image src="/33.png" alt="" width={16} height={16} className="ml-1 w-4" />
            </button>
          </div>

          {showGuide && (
            <div className="bg-white p-4 text-[12px] rounded-xl mb-4 space-y-5 animate-fadeIn">
              {/* STEP 1 */}
              <div className="space-y-2">
                <div className="flex items-start gap-2">
                  <span className="bg-green-100 border border-green-800 text-green-800 w-9 h-6 rounded-full flex items-center justify-center font-bold">
                    1
                  </span>
                  <p className="font-semibold">{t.guideStep1Title(paymentMethod)}</p>
                </div>
                <Image
                  src={paymentInfo[paymentMethod]?.labelImage || "/label-1.webp"}
                  alt="step1"
                  width={0}
                  height={0}
                  sizes="100vw"
                  style={{ width: "100%", height: "auto" }}
                  className="border-l border-gray-300 ml-2 pl-2"
                />
              </div>

              {/* STEP 2 */}
              <div className="space-y-2">
                <div className="flex items-start gap-2">
                  <span className="bg-green-100 border border-green-800 text-green-800 w-7 h-6 rounded-full flex items-center justify-center font-bold">
                    2
                  </span>
                  <p className="font-semibold">{t.guideStep2Title(paymentMethod)}</p>
                </div>
                <Image
                  src={paymentInfo[paymentMethod]?.guideImage || "/guide-1.webp"}
                  alt="step2"
                  width={0}
                  height={0}
                  sizes="100vw"
                  style={{ width: "100%", height: "auto" }}
                  className="rounded-lg w-full"
                />
              </div>

              <div className="flex justify-center">
                <button
                  onClick={() => setShowGuide(false)}
                  className="bg-[#156E32] text-white py-3 px-10 rounded-full font-semibold"
                >
                  {t.guideClose}
                </button>
              </div>
            </div>
          )}

          {/* Step 1 */}
          <div className="space-y-6 px-4 py-6 rounded-2xl bg-white">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="bg-green-100 border border-green-800 text-green-800 w-6 h-6 rounded-full flex items-center justify-center font-bold">
                  1
                </span>
                <h2 className="text-base">{t.step1Title(paymentMethod)}</h2>
              </div>

              <div className="px-0 space-y-3">
                <div className="p-3 border border-gray-200 rounded-lg flex justify-between items-center">
                  <div className="flex gap-3 items-center">
                    <Image src="/11.png" alt="" width={40} height={40} className="w-10" />
                    <div>
                      <p className="text-xs text-gray-400">{t.walletNo}</p>
                      <p className="text-xl font-semibold tracking-wider">
                        {randomNumber}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => copyToClipboard(randomNumber)}
                    className="bg-[#156E32] hover:bg-green-700 px-2 py-1.5 rounded-lg text-white"
                  >
                    {t.copy}
                  </button>
                </div>

                <div className="flex items-center gap-2 bg-[#FCF2F1] p-4 rounded-lg">
                  <Image 
                    src={paymentMethod === "Nagad" ? "/sprites3.png" : "/sprites2.png"} 
                    alt="" 
                    width={40} 
                    height={40} 
                  />
                  <p className="text-[#FF6771]  font-semibold text-sm">
                    {t.cashOutInstruction}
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
                <h2 className="text-md font-semibold">{t.step2Title}</h2>
              </div>

              <input
                type="text"
                value={trxId}
                onChange={(e) => setTrxId(e.target.value)}
                placeholder={t.trxIdPlaceholder}
                className="w-full bg-[#F9FAF9] text-[#9D9DA8] placeholder-[#9D9DA8] px-4 py-3 rounded-md border border-green-800 focus:outline-none"
              />

              <button
                type="submit"
                disabled={trxId?.length === 0 || (!packageId && !amount) || mutation.isPending}
                className={`w-full text-white font-bold py-4 rounded-lg transition-colors ${
                  trxId?.length === 0 || (!packageId && !amount) || mutation.isPending
                    ? "bg-[#DEDEDE] cursor-not-allowed"
                    : "bg-[#016647]"
                }`}
              >
                {mutation.isPending ? "Processing..." : t.submit}
              </button>
            </form>
          </div>
        </div>

        {/* Footer Note */}
        <div className="rounded-2xl px-4 text-gray-500 text-sm space-y-3 pb-10">
          <p>{t.note1}</p>
          <p>{t.note2}</p>
          <p className="font-semibold">{t.noteImportant}</p>
        </div>
      </main>
      <AlertContainer alerts={alerts} onRemove={removeAlert} />
    </div>
  );
}
