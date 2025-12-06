"use client";

export default function DotsLoader() {
  return (
    <div className="flex items-center min-h-screen max-w-lg mx-auto justify-center gap-2 p-6">
      <div className="w-3 h-3 bg-blue-500 rounded-full animate-bounce"></div>
      <div className="w-3 h-3 bg-blue-500 rounded-full animate-bounce [animation-delay:.2s]"></div>
      <div className="w-3 h-3 bg-blue-500 rounded-full animate-bounce [animation-delay:.4s]"></div>
    </div>
  );
}
