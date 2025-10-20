"use client";

import { useState } from "react";
import { Sidebar } from "@/components/layout/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  CogIcon,
  BellIcon,
  ShieldCheckIcon,
  GlobeAltIcon,
  KeyIcon,
  CircleStackIcon,
  CloudArrowUpIcon,
  ExclamationTriangleIcon,
} from "@heroicons/react/24/outline";

export default function SettingsPage() {
  const [settings, setSettings] = useState({
    // General Settings
    appName: "Pothole Detection System",
    description: "AI-powered pothole detection and reporting platform",
    defaultLanguage: "en",
    timezone: "UTC",
    
    // Notification Settings
    emailNotifications: true,
    pushNotifications: true,
    smsNotifications: false,
    reportNotifications: true,
    statusUpdateNotifications: true,
    
    // Security Settings
    twoFactorAuth: false,
    sessionTimeout: 30,
    passwordMinLength: 8,
    requirePasswordUpdate: false,
    
    // API Settings
    googleMapsApiKey: "",
    firebaseConfig: "",
    notificationApiKey: "",
    
    // Feature Flags
    aiDetection: true,
    mapIntegration: true,
    analytics: true,
    userManagement: true,
    bulkImport: false,
    
    // Data Settings
    dataRetention: 365,
    autoBackup: true,
    exportFormat: "json",
  });

  const handleInputChange = (key: string, value: string | number | boolean) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    // In a real app, this would save to backend
    console.log("Saving settings:", settings);
    alert("Settings saved successfully!");
  };

  const handleReset = () => {
    // Reset to default values
    if (confirm("Are you sure you want to reset all settings to default?")) {
      // Reset logic here
      alert("Settings reset to default values");
    }
  };

  return (
    <Sidebar>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
            <p className="text-gray-600">
              Configure system settings and preferences
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="ghost" onClick={handleReset}>
              Reset to Default
            </Button>
            <Button variant="primary" onClick={handleSave}>
              Save Changes
            </Button>
          </div>
        </div>

        {/* General Settings */}
        <Card variant="glass">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CogIcon className="h-5 w-5" />
              General Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Application Name
                </label>
                <Input
                  value={settings.appName}
                  onChange={(e) => handleInputChange("appName", e.target.value)}
                  variant="glass"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Default Language
                </label>
                <select
                  value={settings.defaultLanguage}
                  onChange={(e) => handleInputChange("defaultLanguage", e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-white/30 bg-white/20 backdrop-blur-md text-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="en">English</option>
                  <option value="es">Spanish</option>
                  <option value="fr">French</option>
                  <option value="de">German</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  value={settings.description}
                  onChange={(e) => handleInputChange("description", e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 rounded-lg border border-white/30 bg-white/20 backdrop-blur-md text-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Timezone
                </label>
                <select
                  value={settings.timezone}
                  onChange={(e) => handleInputChange("timezone", e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-white/30 bg-white/20 backdrop-blur-md text-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="UTC">UTC</option>
                  <option value="EST">Eastern Time</option>
                  <option value="PST">Pacific Time</option>
                  <option value="CST">Central Time</option>
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Notification Settings */}
        <Card variant="glass">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BellIcon className="h-5 w-5" />
              Notification Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-gray-700">
                    Email Notifications
                  </label>
                  <input
                    type="checkbox"
                    checked={settings.emailNotifications}
                    onChange={(e) => handleInputChange("emailNotifications", e.target.checked)}
                    className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-gray-700">
                    Push Notifications
                  </label>
                  <input
                    type="checkbox"
                    checked={settings.pushNotifications}
                    onChange={(e) => handleInputChange("pushNotifications", e.target.checked)}
                    className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-gray-700">
                    SMS Notifications
                  </label>
                  <input
                    type="checkbox"
                    checked={settings.smsNotifications}
                    onChange={(e) => handleInputChange("smsNotifications", e.target.checked)}
                    className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                  />
                </div>
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-gray-700">
                    New Report Notifications
                  </label>
                  <input
                    type="checkbox"
                    checked={settings.reportNotifications}
                    onChange={(e) => handleInputChange("reportNotifications", e.target.checked)}
                    className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-gray-700">
                    Status Update Notifications
                  </label>
                  <input
                    type="checkbox"
                    checked={settings.statusUpdateNotifications}
                    onChange={(e) => handleInputChange("statusUpdateNotifications", e.target.checked)}
                    className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Security Settings */}
        <Card variant="glass">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShieldCheckIcon className="h-5 w-5" />
              Security Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-gray-700">
                    Two-Factor Authentication
                  </label>
                  <input
                    type="checkbox"
                    checked={settings.twoFactorAuth}
                    onChange={(e) => handleInputChange("twoFactorAuth", e.target.checked)}
                    className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Session Timeout (minutes)
                  </label>
                  <Input
                    type="number"
                    value={settings.sessionTimeout}
                    onChange={(e) => handleInputChange("sessionTimeout", parseInt(e.target.value))}
                    variant="glass"
                  />
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Minimum Password Length
                  </label>
                  <Input
                    type="number"
                    value={settings.passwordMinLength}
                    onChange={(e) => handleInputChange("passwordMinLength", parseInt(e.target.value))}
                    variant="glass"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-gray-700">
                    Require Regular Password Updates
                  </label>
                  <input
                    type="checkbox"
                    checked={settings.requirePasswordUpdate}
                    onChange={(e) => handleInputChange("requirePasswordUpdate", e.target.checked)}
                    className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* API Configuration */}
        <Card variant="glass">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <KeyIcon className="h-5 w-5" />
              API Configuration
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Google Maps API Key
                </label>
                <Input
                  type="password"
                  value={settings.googleMapsApiKey}
                  onChange={(e) => handleInputChange("googleMapsApiKey", e.target.value)}
                  placeholder="Enter Google Maps API key"
                  variant="glass"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Firebase Configuration
                </label>
                <textarea
                  value={settings.firebaseConfig}
                  onChange={(e) => handleInputChange("firebaseConfig", e.target.value)}
                  placeholder="Enter Firebase configuration JSON"
                  rows={4}
                  className="w-full px-3 py-2 rounded-lg border border-white/30 bg-white/20 backdrop-blur-md text-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Notification Service API Key
                </label>
                <Input
                  type="password"
                  value={settings.notificationApiKey}
                  onChange={(e) => handleInputChange("notificationApiKey", e.target.value)}
                  placeholder="Enter notification API key"
                  variant="glass"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Feature Flags */}
        <Card variant="glass">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <GlobeAltIcon className="h-5 w-5" />
              Feature Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-gray-700">
                    AI-Powered Detection
                  </label>
                  <input
                    type="checkbox"
                    checked={settings.aiDetection}
                    onChange={(e) => handleInputChange("aiDetection", e.target.checked)}
                    className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-gray-700">
                    Map Integration
                  </label>
                  <input
                    type="checkbox"
                    checked={settings.mapIntegration}
                    onChange={(e) => handleInputChange("mapIntegration", e.target.checked)}
                    className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-gray-700">
                    Analytics Dashboard
                  </label>
                  <input
                    type="checkbox"
                    checked={settings.analytics}
                    onChange={(e) => handleInputChange("analytics", e.target.checked)}
                    className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                  />
                </div>
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-gray-700">
                    User Management
                  </label>
                  <input
                    type="checkbox"
                    checked={settings.userManagement}
                    onChange={(e) => handleInputChange("userManagement", e.target.checked)}
                    className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-gray-700">
                    Bulk Import/Export
                  </label>
                  <input
                    type="checkbox"
                    checked={settings.bulkImport}
                    onChange={(e) => handleInputChange("bulkImport", e.target.checked)}
                    className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Data Management */}
        <Card variant="glass">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CircleStackIcon className="h-5 w-5" />
              Data Management
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Data Retention Period (days)
                  </label>
                  <Input
                    type="number"
                    value={settings.dataRetention}
                    onChange={(e) => handleInputChange("dataRetention", parseInt(e.target.value))}
                    variant="glass"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-gray-700">
                    Automatic Backup
                  </label>
                  <input
                    type="checkbox"
                    checked={settings.autoBackup}
                    onChange={(e) => handleInputChange("autoBackup", e.target.checked)}
                    className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                  />
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Export Format
                  </label>
                  <select
                    value={settings.exportFormat}
                    onChange={(e) => handleInputChange("exportFormat", e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-white/30 bg-white/20 backdrop-blur-md text-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="json">JSON</option>
                    <option value="csv">CSV</option>
                    <option value="xml">XML</option>
                  </select>
                </div>
                <div className="flex gap-2">
                  <Button variant="glass" size="sm">
                    <CloudArrowUpIcon className="h-4 w-4 mr-2" />
                    Export Data
                  </Button>
                  <Button variant="glass" size="sm">
                    <CircleStackIcon className="h-4 w-4 mr-2" />
                    Backup Now
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Danger Zone */}
        <Card variant="glass">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-600">
              <ExclamationTriangleIcon className="h-5 w-5" />
              Danger Zone
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <h4 className="text-sm font-medium text-red-800 mb-2">
                Reset All Settings
              </h4>
              <p className="text-sm text-red-600 mb-3">
                This will reset all settings to their default values. This action cannot be undone.
              </p>
              <Button variant="ghost" size="sm" className="text-red-600 border-red-300">
                Reset All Settings
              </Button>
            </div>
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <h4 className="text-sm font-medium text-red-800 mb-2">
                Clear All Data
              </h4>
              <p className="text-sm text-red-600 mb-3">
                This will permanently delete all reports, users, and system data. This action cannot be undone.
              </p>
              <Button variant="ghost" size="sm" className="text-red-600 border-red-300">
                Clear All Data
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </Sidebar>
  );
}
