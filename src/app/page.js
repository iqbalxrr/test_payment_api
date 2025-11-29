import Image from "next/image";

export default function Home() {
  return (
    <div className="flex min-h-screen mx-auto max-w-lg items-center justify-center bg-zinc-50 font-sans ">
      <div className="max-w-md rounded-xl  p-8 shadow-lg">
        <h1 className="mb-4 text-2xl font-bold text-gray-900">
          Welcome to Next.js!
        </h1>
        <p className="mb-6 text-gray-700">
          This is a simple starter page using Tailwind CSS for styling.
        </p>
        <Image
          src="/nextjs-logo.png"
          alt="Next.js Logo"
          width={200}
          height={60}
          className="mx-auto"
        />
      </div>
    </div>
  );
}
