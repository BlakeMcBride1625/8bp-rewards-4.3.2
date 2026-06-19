import React from 'react';
import { motion } from 'framer-motion';
import { Shield, FileText } from 'lucide-react';

const TermsOfServicePage: React.FC = () => {
  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-12"
        >
          <div className="w-16 h-16 bg-surface-elevated rounded-full flex items-center justify-center mx-auto mb-4 shadow-glow-sm">
            <FileText className="w-8 h-8 text-content-primary" />
          </div>
          <h1 className="text-4xl font-bold text-content-primary mb-4">
            Terms of Service
          </h1>
          <p className="text-content-secondary">
            Last Updated: 23 November 2025
          </p>
        </motion.div>

        {/* Content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="card space-y-6"
        >
          <section>
            <h2 className="text-2xl font-bold text-content-primary mb-4">
              1. Acceptance of Terms
            </h2>
            <p className="text-content-secondary leading-relaxed">
              By accessing and using the 8 Ball Pool Rewards System ("the Service"), you accept and agree to be bound by the terms and provision of this agreement. If you do not agree to these Terms of Service, please do not use the Service.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-content-primary mb-4">
              2. Description of Service
            </h2>
            <p className="text-content-secondary leading-relaxed mb-3">
              The 8 Ball Pool Rewards System is an automated service that helps users claim daily rewards from 8 Ball Pool. The Service includes:
            </p>
            <ul className="list-disc list-inside text-content-secondary space-y-2 ml-4">
              <li>Automated reward claiming at scheduled intervals (every 6 hours)</li>
              <li>User registration and account management</li>
              <li>Account verification via Discord bot (optional verification of 8 Ball Pool account level and rank)</li>
              <li>Discord bot integration for notifications, commands, and account verification</li>
              <li>Web-based admin dashboard for monitoring and management</li>
              <li>User dashboard for viewing linked accounts, claim history, and screenshots</li>
              <li>Leaderboard system tracking claim statistics and verified account information</li>
              <li>Screenshot storage and viewing of claim confirmations</li>
              <li>Account deregistration requests and management</li>
              <li>Multi-account support with Discord OAuth authentication</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-content-primary mb-4">
              3. User Responsibilities
            </h2>
            <p className="text-content-secondary leading-relaxed mb-3">
              By using this Service, you agree to:
            </p>
            <ul className="list-disc list-inside text-content-secondary space-y-2 ml-4">
              <li>Provide accurate and truthful information during registration</li>
              <li>Keep your 8 Ball Pool User ID secure and confidential</li>
              <li>Use the Service only for your own personal 8 Ball Pool accounts</li>
              <li>Not abuse, exploit, or attempt to disrupt the Service</li>
              <li>Comply with all applicable 8 Ball Pool terms of service</li>
              <li>Ensure any screenshots submitted for verification are accurate and represent your own account</li>
              <li>Maintain the accuracy of your account information and notify us of any changes</li>
              <li>Respect the privacy and rights of other users</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-content-primary mb-4">
              4. Account Verification
            </h2>
            <p className="text-content-secondary leading-relaxed mb-3">
              The Service offers optional account verification through our Discord bot:
            </p>
            <ul className="list-disc list-inside text-content-secondary space-y-2 ml-4">
              <li>You may submit screenshots of your 8 Ball Pool account to verify your level and rank</li>
              <li>Verification data (level, rank, username) may be stored and displayed on the leaderboard</li>
              <li>Verification is optional and not required to use the automated claiming service</li>
              <li>We use automated image processing (OCR/Vision API) to extract account information</li>
              <li>You are responsible for ensuring submitted screenshots accurately represent your account</li>
              <li>We reserve the right to verify or reject verification submissions at our discretion</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-content-primary mb-4">
              5. Screenshot Storage and Privacy
            </h2>
            <p className="text-content-secondary leading-relaxed mb-3">
              The Service stores screenshots related to your account activity:
            </p>
            <ul className="list-disc list-inside text-content-secondary space-y-2 ml-4">
              <li>Claim confirmation screenshots are automatically captured and stored</li>
              <li>Screenshots are stored securely and only accessible to you and authorised administrators</li>
              <li>You may request deletion of your screenshots through your user dashboard</li>
              <li>Screenshots may be used for troubleshooting, verification, and service improvement</li>
              <li>We retain screenshots for a reasonable period as described in our Privacy Policy</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-content-primary mb-4">
              6. Service Availability
            </h2>
            <p className="text-content-secondary leading-relaxed">
              We strive to maintain high availability of the Service, but we do not guarantee uninterrupted access. The Service may be temporarily unavailable due to maintenance, updates, or factors beyond our control. We are not liable for any missed reward claims due to service interruptions.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-content-primary mb-4">
              7. Disclaimer of Warranties
            </h2>
            <p className="text-content-secondary leading-relaxed">
              THE SERVICE IS PROVIDED "AS IS" WITHOUT WARRANTIES OF ANY KIND, EITHER EXPRESS OR IMPLIED. We do not guarantee that rewards will always be successfully claimed, and we are not responsible for any issues arising from the use of this Service with your 8 Ball Pool account.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-content-primary mb-4">
              8. Limitation of Liability
            </h2>
            <p className="text-content-secondary leading-relaxed">
              In no event shall EpilDevConnect or its operators be liable for any indirect, incidental, special, consequential, or punitive damages resulting from your use or inability to use the Service. This includes, but is not limited to, loss of game progress, account suspension, or any other damages.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-content-primary mb-4">
              9. Third-Party Services
            </h2>
            <p className="text-content-secondary leading-relaxed">
              This Service interacts with 8 Ball Pool (owned by Miniclip), Discord, and other third-party services. We are not affiliated with, endorsed by, or sponsored by these third parties. Use of this Service is at your own risk, and you acknowledge that it may violate 8 Ball Pool's terms of service. Third-party services have their own terms of service and privacy policies that you must comply with.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-content-primary mb-4">
              10. Data and Privacy
            </h2>
            <p className="text-content-secondary leading-relaxed">
              We collect and store your 8 Ball Pool User ID, username, verification data (if provided), Discord information (if you use OAuth), claim records, and screenshots to provide the Service. We do not collect passwords or other sensitive account information. For more details, please see our Privacy Policy.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-content-primary mb-4">
              11. Account Termination and Deregistration
            </h2>
            <p className="text-content-secondary leading-relaxed mb-3">
              You may request account deregistration at any time through your user dashboard. Upon request:
            </p>
            <ul className="list-disc list-inside text-content-secondary space-y-2 ml-4">
              <li>Automated claiming will cease immediately</li>
              <li>Your account data will be marked for deletion</li>
              <li>Administrators will process your request within a reasonable timeframe</li>
              <li>Some data may be retained for legal compliance or dispute resolution purposes</li>
            </ul>
            <p className="text-content-secondary leading-relaxed mt-3">
              We reserve the right to suspend or terminate your access to the Service at any time, with or without notice, for conduct that we believe violates these Terms of Service or is harmful to other users, us, or third parties.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-content-primary mb-4">
              12. Changes to Terms
            </h2>
            <p className="text-content-secondary leading-relaxed">
              We reserve the right to modify these Terms of Service at any time. Changes will be effective immediately upon posting. Your continued use of the Service after changes constitutes acceptance of the modified terms.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-content-primary mb-4">
              13. Contact Information
            </h2>
            <p className="text-content-secondary leading-relaxed">
              If you have any questions about these Terms of Service, please contact us through our Contact page or email us at connectwithme@epildevconnect.uk
            </p>
          </section>

          <div className="mt-8 p-4 bg-surface-secondary border border-border rounded-lg">
            <div className="flex items-start space-x-3">
              <Shield className="w-5 h-5 text-content-secondary mt-0.5" />
              <div>
                <h3 className="font-semibold text-content-primary mb-1">
                  Important Notice
                </h3>
                <p className="text-sm text-content-secondary">
                  This Service is provided for convenience and entertainment purposes. Use at your own discretion and ensure compliance with all applicable 8 Ball Pool terms and conditions. Automated claiming may violate Miniclip's terms of service, and use of this Service is at your own risk.
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default TermsOfServicePage;
