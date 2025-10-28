import React from "react";

const TermsPage = () => {
  return (
    <main className="max-w-4xl mx-auto p-6 space-y-6">
      <h1 className="text-3xl font-bold">Terms and Conditions</h1>
      <p>Last updated: March 13, 2025</p>

      <section>
        <h2 className="text-xl font-semibold mt-4">1. Introduction</h2>
        <p>
          Welcome to our Editor App. By accessing and using our service, you
          agree to comply with these Terms and Conditions. If you do not agree,
          please do not use the application.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-semibold mt-4">2. Account and Usage</h2>
        <ul className="list-disc ml-6 space-y-2">
          <li>
            You must be at least 13 years old to use this application.
          </li>
          <li>
            You are responsible for maintaining the security of your account.
          </li>
          <li>
            You agree not to misuse the app or engage in unauthorized activities.
          </li>
        </ul>
      </section>

      <section>
        <h2 className="text-xl font-semibold mt-4">3. User Content</h2>
        <ul className="list-disc ml-6 space-y-2">
          <li>
            You retain ownership of any content you create within the app.
          </li>
          <li>
            By using the app, you grant us a non-exclusive license to store and process your content.
          </li>
          <li>
            You agree not to upload illegal, harmful, or offensive content.
          </li>
        </ul>
      </section>

      <section>
        <h2 className="text-xl font-semibold mt-4">4. Prohibited Activities</h2>
        <p>While using our app, you agree not to:</p>
        <ul className="list-disc ml-6 space-y-2">
          <li>Engage in fraudulent or illegal activities.</li>
          <li>Upload viruses or malicious code.</li>
          <li>Infringe on intellectual property rights.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-xl font-semibold mt-4">5. Subscription and Payments</h2>
        <p>
          If the app offers premium features, subscription payments are processed securely. No refunds will be issued for unused time after cancellation.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-semibold mt-4">6. Termination</h2>
        <p>
          We reserve the right to terminate accounts that violate these Terms and Conditions.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-semibold mt-4">7. Limitation of Liability</h2>
        <p>
          We are not responsible for any loss or damage resulting from your use of the app.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-semibold mt-4">8. Changes to These Terms</h2>
        <p>
          We may update these Terms from time to time. Continued use of the app after changes indicates acceptance.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-semibold mt-4">9. Contact Information</h2>
        <p>
          If you have any questions, please contact us at support@example.com.
        </p>
      </section>
    </main>
  );
};

export default TermsPage;
