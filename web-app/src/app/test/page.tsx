"use client";

import { Sidebar } from "@/components/layout/sidebar";

export default function TestPage() {
  return (
    <Sidebar>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Test Dashboard</h1>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
          <h2 className="text-lg font-semibold mb-4">This is a test page</h2>
          <p className="text-gray-600 dark:text-gray-300">If you can see this content, the layout is working!</p>
        </div>
        <div className="glass p-6 rounded-lg">
          <h3 className="text-lg font-semibold mb-4">Glassmorphism Test</h3>
          <p className="text-gray-600">This should have a glass effect.</p>
        </div>
      </div>
    </Sidebar>
  );
}
