import { Shield, Lock, Database } from "lucide-react";
import { motion } from "framer-motion";

export function SecurityComplianceSection() {
  const highlights = [
    {
      icon: Shield,
      title: "ISO 27001-aligned controls",
      description:
        "Rigorous access policies, asset management, and incident response processes built around ISO 27001 requirements.",
    },
    {
      icon: Lock,
      title: "Encryption by default",
      description:
        "Data in transit and at rest is protected with modern encryption standards, including TLS 1.3 and AES-256.",
    },
    {
      icon: Database,
      title: "Continuous monitoring",
      description:
        "Automated logging, intrusion detection, and quarterly reviews keep your recordings protected around the clock.",
    },
  ];

  return (
    <section
      id="security"
      className="px-4 md:px-8 py-12 md:py-20 bg-gradient-to-b from-gray-900 via-gray-950 to-black text-gray-100"
    >
      <div className="max-w-5xl mx-auto text-center space-y-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="space-y-4"
        >
          <p className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-purple-300">
            <span className="h-2 w-2 rounded-full bg-purple-400" />
            Security & Compliance
          </p>
          <h2 className="text-3xl md:text-5xl font-bold text-white">
            Enterprise-grade protection, built to meet ISO 27001 standards
          </h2>
          <p className="text-base md:text-lg text-gray-300 max-w-3xl mx-auto">
            Direct Studio follows the administrative, technical, and physical safeguards
            defined by the ISO 27001 framework — ensuring every recording stays secure.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-6">
          {highlights.map((highlight) => (
            <motion.div
              key={highlight.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 p-6 text-left space-y-4"
            >
              <highlight.icon className="w-10 h-10 text-purple-300" />
              <div className="space-y-2">
                <h3 className="text-xl font-semibold text-white">
                  {highlight.title}
                </h3>
                <p className="text-sm text-gray-300">
                  {highlight.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>

        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
          className="text-xs text-gray-500"
        >
          ISO 27001 certification audit is currently in progress.
        </motion.p>
      </div>
    </section>
  );
}
