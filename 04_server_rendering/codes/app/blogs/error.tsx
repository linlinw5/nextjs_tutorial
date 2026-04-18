"use client";

export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="min-h-screen bg-indigo-50 flex items-center justify-center">
      <div className="text-center">
        <p className="text-red-500 mb-4">{error.message}</p>
        <button onClick={reset} className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors text-sm">
          Try again
        </button>
      </div>
    </div>
  );
}
