import React from "react";

const PermissionsPage = () => {
  return (
    <main className="max-w-4xl mx-auto p-6 space-y-6">
      <h1 className="text-3xl font-bold">Granting Permissions for ScreenRecorder App</h1>
      <p>To use all features of the ScreenRecorder App on macOS, you need to grant the following permissions:</p>

      {/* Accessibility Permission */}
      <section>
        <h2 className="text-xl font-semibold mt-4">1. Grant Accessibility Permission</h2>
        <p>The app requires Accessibility access to control system interactions. Follow these steps:</p>
        <ol className="list-decimal ml-6 space-y-2">
          <li>Open <strong>System Settings</strong> on your Mac.</li>
          <li>Go to <strong>Privacy & Security</strong> → <strong>Accessibility</strong>.</li>
          <li>Click the <strong>“+” (Add)</strong> button.</li>
          <li>Find and select <strong>ScreenRecorder App</strong> from your Applications folder.</li>
          <li>Enable the toggle next to the app's name.</li>
          <li>Restart the app to apply changes.</li>
        </ol>
      </section>

      {/* Screen Recording Permission */}
      <section>
        <h2 className="text-xl font-semibold mt-4">2. Grant Screen Recording Permission</h2>
        <p>macOS requires explicit permission to record your screen. Follow these steps:</p>
        <ol className="list-decimal ml-6 space-y-2">
          <li>Open <strong>System Settings</strong>.</li>
          <li>Go to <strong>Privacy & Security</strong> → <strong>Screen Recording</strong>.</li>
          <li>Find <strong>ScreenRecorder App</strong> in the list.</li>
          <li>Enable the toggle next to it.</li>
          <li>If prompted, restart the app.</li>
        </ol>
      </section>

      {/* Microphone Permission */}
      <section>
        <h2 className="text-xl font-semibold mt-4">3. Grant Microphone Permission (If Needed)</h2>
        <p>If you want to record system audio or microphone input, enable this setting:</p>
        <ol className="list-decimal ml-6 space-y-2">
          <li>Open <strong>System Settings</strong>.</li>
          <li>Go to <strong>Privacy & Security</strong> → <strong>Microphone</strong>.</li>
          <li>Find <strong>ScreenRecorder App</strong> and enable the toggle.</li>
        </ol>
      </section>

      {/* Troubleshooting Section */}
      <section>
        <h2 className="text-xl font-semibold mt-4">4. Troubleshooting Issues</h2>
        <p>If the app still doesn't work after granting permissions:</p>
        <ul className="list-disc ml-6 space-y-2">
          <li>Ensure you've restarted the app after making changes.</li>
          <li>Try restarting your Mac if permissions don’t apply immediately.</li>
          <li>Check for macOS updates in <strong>System Settings → Software Update</strong>.</li>
          <li>If issues persist, remove the app from Accessibility/Screen Recording and re-add it.</li>
        </ul>
      </section>

      {/* Contact Information */}
      <section>
        <h2 className="text-xl font-semibold mt-4">Need Help?</h2>
        <p>If you need further assistance, contact our support team at <strong>support@directstudio.ai</strong>.</p>
      </section>
    </main>
  );
};

export default PermissionsPage;
