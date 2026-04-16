import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useSpring, useInView, AnimatePresence } from 'framer-motion';

const fadeUp = {
    hidden: { opacity: 0, y: 40 },
    show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
};

const fadeIn = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { duration: 0.7, ease: 'easeOut' } },
};

const staggerContainer = (staggerChildren = 0.12, delayChildren = 0.1) => ({
    hidden: {},
    show: { transition: { staggerChildren, delayChildren } },
});

function AnimatedSection({ children, className = '', delay = 0, amount = 0.15 }) {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true, amount });
    return (
        <motion.div
            ref={ref}
            variants={fadeUp}
            initial="hidden"
            animate={isInView ? 'show' : 'hidden'}
            transition={{ delay }}
            className={className}
        >
            {children}
        </motion.div>
    );
}

function ScrollProgress() {
    const { scrollYProgress } = useScroll();
    const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 30 });
    return (
        <motion.div
            className="fixed top-0 left-0 right-0 h-1 bg-gradient-to-r from-rose-500 via-pink-500 to-rose-600 origin-left z-[100] shadow-lg shadow-rose-500/40"
            style={{ scaleX }}
        />
    );
}

const PROBLEMS = [
    { icon: '🚫', title: 'No Transparency', desc: 'Donors have no visibility into how their funds are actually spent. Money disappears into organizations with no trail.' },
    { icon: '📊', title: 'No Milestone Tracking', desc: 'Funds are released all at once with no checkpoints — there is no way to verify that goals were actually achieved.' },
    { icon: '📄', title: 'No Proof of Usage', desc: 'No requirement to show receipts, photos, or proof that donated money was used as promised.' },
    { icon: '💔', title: 'Donor Trust Issues', desc: 'High-profile charity fraud cases have eroded public trust. Donors are hesitant to give without accountability.' },
];

const SOLUTIONS = [
    { icon: '🔗', title: 'Donations on Blockchain', desc: 'Every donation is an immutable transaction. Permanently recorded, publicly verifiable, impossible to alter.' },
    { icon: '🔒', title: 'Smart Contract Locking', desc: 'Funds are locked in auditable smart contracts and can only be released when predefined conditions are met.' },
    { icon: '📸', title: 'IPFS Proof Upload', desc: 'Charities must upload verifiable proof documents to IPFS before milestone funds are unlocked.' },
    { icon: '👁️', title: 'Public Transparency', desc: 'Anyone can verify transactions on the blockchain. Zero chance of hidden fund misuse.' },
];

const STEPS = [
    { step: '1', icon: '🏛️', title: 'Charity Creates Campaign', desc: 'Charity deploys a smart contract with a funding goal and defined milestones.' },
    { step: '2', icon: '💸', title: 'Donor Donates Crypto', desc: 'Donor sends ETH directly to the smart contract. Funds are locked instantly.' },
    { step: '3', icon: '🔐', title: 'Funds Locked in Contract', desc: 'Zero access to funds until milestone conditions are verified on-chain.' },
    { step: '4', icon: '📤', title: 'Proof Uploaded → Released', desc: 'Charity uploads IPFS proof. Smart contract verifies and releases the milestone amount.' },
];

const MILESTONES = [
    { id: 1, title: 'Phase 1: Site Survey & Planning', amount: 30, status: 'released', proof: 'Survey docs + photos on IPFS' },
    { id: 2, title: 'Phase 2: Equipment Purchase', amount: 40, status: 'pending', proof: 'Awaiting proof upload' },
    { id: 3, title: 'Phase 3: Installation & Verification', amount: 30, status: 'locked', proof: 'Locked until Phase 2 complete' },
];

const COMPARISON = [
    ['Fund Tracking', 'Internal spreadsheet only', 'Immutable blockchain record'],
    ['Proof of Usage', 'Optional, unverified', 'IPFS proof mandatory'],
    ['Fund Release', 'Instant, no conditions', 'Milestone-gated release'],
    ['Control', 'Centralized organization', 'Smart contract automation'],
    ['Donor Verification', 'Not possible', 'Public blockchain explorer'],
    ['Fraud Risk', 'High — opaque processes', 'Near zero — code enforced'],
];

function SectionLabel({ color, children }) {
    return (
        <span className={`text-xs font-bold tracking-widest uppercase ${color}`}>{children}</span>
    );
}

function SectionTitle({ children }) {
    return (
        <h2 className="text-4xl md:text-5xl font-extrabold mt-3 text-white leading-tight">{children}</h2>
    );
}

export default function HomePage({ onTabChange }) {
    const [progressWidth, setProgressWidth] = useState(0);

    useEffect(() => {
        const timer = setTimeout(() => setProgressWidth(30), 800);
        return () => clearTimeout(timer);
    }, []);

    return (
        <div className="w-full -mx-4 px-0">
            <ScrollProgress />

            {/* ── HERO ── */}
            <section className="flex flex-col items-center justify-center min-h-[88vh] text-center px-4 max-w-4xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: 60 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, ease: 'easeOut' }}
                    className="space-y-8"
                >
                    <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.5, delay: 0.2 }}
                        className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-rose-500/10 text-rose-400 text-sm font-medium border border-rose-500/20"
                    >
                        <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
                        </span>
                        Hardhat Localhost · Chain ID 31337
                    </motion.div>

                    <motion.h1
                        initial={{ opacity: 0, y: 40 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.3 }}
                        className="text-5xl md:text-7xl font-extrabold tracking-tight bg-gradient-to-br from-white via-slate-200 to-slate-500 bg-clip-text text-transparent leading-tight"
                    >
                        Transparent Charity,<br />Verifiable Impact
                    </motion.h1>

                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.8, delay: 0.5 }}
                        className="text-lg md:text-xl text-slate-400 leading-relaxed max-w-2xl mx-auto"
                    >
                        Every donation is permanently recorded on the blockchain. Funds are locked in smart contracts and released only when proven milestones are met.
                    </motion.p>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.7 }}
                        className="flex flex-wrap justify-center gap-4"
                    >
                        <motion.button
                            whileHover={{ scale: 1.04 }}
                            whileTap={{ scale: 0.97 }}
                            onClick={() => onTabChange('browse')}
                            className="px-8 py-3.5 rounded-full bg-rose-600 hover:bg-rose-500 text-white font-bold transition-colors shadow-xl shadow-rose-500/30 text-lg"
                        >
                            Explore Campaigns
                        </motion.button>
                        <motion.button
                            whileHover={{ scale: 1.04 }}
                            whileTap={{ scale: 0.97 }}
                            onClick={() => onTabChange('create')}
                            className="px-8 py-3.5 rounded-full bg-slate-800 hover:bg-slate-700 text-white font-bold transition-colors text-lg border border-slate-700"
                        >
                            Start a Campaign
                        </motion.button>
                    </motion.div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1.2, duration: 0.8 }}
                    className="mt-16 flex flex-col items-center gap-2 text-slate-600 text-xs"
                >
                    <span>Scroll to explore</span>
                    <motion.svg
                        animate={{ y: [0, 6, 0] }}
                        transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
                        className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"
                    >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </motion.svg>
                </motion.div>
            </section>

            {/* ── PROBLEM ── */}
            <section className="py-24 px-4 bg-gradient-to-b from-slate-950 to-red-950/10">
                <div className="max-w-5xl mx-auto">
                    <AnimatedSection className="text-center mb-14">
                        <SectionLabel color="text-red-400">The Problem</SectionLabel>
                        <SectionTitle>Traditional Charity Platforms<br /><span className="text-red-400">Are Broken</span></SectionTitle>
                        <p className="text-slate-400 mt-4">Billions of dollars donated every year with zero accountability.</p>
                    </AnimatedSection>
                    <motion.div
                        className="grid grid-cols-1 md:grid-cols-2 gap-6"
                        variants={staggerContainer(0.12, 0.1)}
                        initial="hidden"
                        whileInView="show"
                        viewport={{ once: true, amount: 0.1 }}
                    >

                        {PROBLEMS.map(({ icon, title, desc }) => (
                            <motion.div
                                key={title}
                                variants={fadeUp}
                                whileHover={{ scale: 1.02, borderColor: 'rgba(239,68,68,0.5)' }}
                                className="flex gap-4 p-6 bg-red-950/20 border border-red-900/40 rounded-2xl cursor-default transition-shadow hover:shadow-xl hover:shadow-red-900/10"
                            >
                                <div className="text-3xl shrink-0">{icon}</div>
                                <div>
                                    <h3 className="font-bold text-red-300 mb-1">❌ {title}</h3>
                                    <p className="text-slate-400 text-sm leading-relaxed">{desc}</p>
                                </div>
                            </motion.div>
                        ))}
                    </motion.div>
                </div>
            </section>

            {/* ── SOLUTION ── */}
            <section className="py-24 px-4 bg-gradient-to-b from-slate-950/50 to-emerald-950/10">
                <div className="max-w-5xl mx-auto">
                    <AnimatedSection className="text-center mb-14">
                        <SectionLabel color="text-emerald-400">Our Solution</SectionLabel>
                        <SectionTitle>Blockchain-Based<br /><span className="text-emerald-400">Transparency Engine</span></SectionTitle>
                        <p className="text-slate-400 mt-4">Every transaction verifiable. Every milestone provable. Every rupee tracked.</p>
                    </AnimatedSection>
                    <motion.div
                        className="grid grid-cols-1 md:grid-cols-2 gap-6"
                        variants={staggerContainer(0.12, 0.1)}
                        initial="hidden"
                        whileInView="show"
                        viewport={{ once: true, amount: 0.1 }}
                    >
                        {SOLUTIONS.map(({ icon, title, desc }) => (
                            <motion.div
                                key={title}
                                variants={fadeUp}
                                whileHover={{ scale: 1.02, borderColor: 'rgba(52,211,153,0.4)' }}
                                className="flex gap-4 p-6 bg-emerald-950/20 border border-emerald-900/40 rounded-2xl cursor-default hover:shadow-xl hover:shadow-emerald-900/10 transition-shadow"
                            >
                                <div className="text-3xl shrink-0">{icon}</div>
                                <div>
                                    <h3 className="font-bold text-emerald-300 mb-1">✅ {title}</h3>
                                    <p className="text-slate-400 text-sm leading-relaxed">{desc}</p>
                                </div>
                            </motion.div>
                        ))}
                    </motion.div>
                </div>
            </section>

            {/* ── HOW IT WORKS ── */}
            <section className="py-24 px-4 bg-slate-950">
                <div className="max-w-5xl mx-auto">
                    <AnimatedSection className="text-center mb-16">
                        <SectionLabel color="text-blue-400">The Process</SectionLabel>
                        <SectionTitle>How It <span className="text-blue-400">Works</span></SectionTitle>
                    </AnimatedSection>
                    <motion.div
                        className="flex flex-col md:flex-row items-start gap-6"
                        variants={staggerContainer(0.15, 0.2)}
                        initial="hidden"
                        whileInView="show"
                        viewport={{ once: true, amount: 0.1 }}
                    >
                        {STEPS.map(({ step, icon, title, desc }, idx) => (
                            <motion.div key={step} variants={fadeUp} className="flex-1 relative">
                                <div className="flex md:flex-col items-center md:items-start gap-4">
                                    <motion.div
                                        whileHover={{ scale: 1.1, rotate: 5 }}
                                        className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center text-2xl shadow-xl shadow-blue-900/40 shrink-0"
                                    >
                                        {icon}
                                    </motion.div>
                                    {idx < 3 && (
                                        <div className="hidden md:block absolute top-7 left-14 right-0 h-0.5 bg-gradient-to-r from-blue-700 to-slate-700" />
                                    )}
                                </div>
                                <div className="mt-4 md:pr-6">
                                    <div className="text-xs text-blue-400 font-bold mb-1">Step {step}</div>
                                    <div className="font-bold text-white">{title}</div>
                                    <p className="text-slate-400 text-sm mt-1">{desc}</p>
                                </div>
                            </motion.div>
                        ))}
                    </motion.div>
                </div>
            </section>

            {/* ── MILESTONE MODEL ── */}
            <section className="py-24 px-4 bg-gradient-to-b from-slate-950 to-purple-950/10">
                <div className="max-w-4xl mx-auto">
                    <AnimatedSection className="text-center mb-14">
                        <SectionLabel color="text-purple-400">Core Innovation</SectionLabel>
                        <SectionTitle>Milestone-Based<br /><span className="text-purple-400">Fund Release</span></SectionTitle>
                        <p className="text-slate-400 mt-4 max-w-2xl mx-auto">Funds are NOT given instantly. They are released stage by stage, with verifiable proof required at each step.</p>
                    </AnimatedSection>
                    <AnimatedSection>
                        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 space-y-5">
                            <div className="flex items-center justify-between text-sm text-slate-400">
                                <span className="font-bold text-white text-lg">Campaign: Clean Water Initiative</span>
                                <span>Goal: 100 ETH</span>
                            </div>
                            {MILESTONES.map(({ id, title, amount, status, proof }, i) => (
                                <motion.div
                                    key={id}
                                    initial={{ opacity: 0, x: -20 }}
                                    whileInView={{ opacity: 1, x: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: i * 0.15, duration: 0.5 }}
                                    className={`flex items-center gap-4 p-5 rounded-2xl border ${status === 'released' ? 'bg-emerald-950/30 border-emerald-800/50' :
                                        status === 'pending' ? 'bg-yellow-950/20 border-yellow-800/40' :
                                            'bg-slate-950/50 border-slate-800'
                                        }`}
                                >
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold shrink-0 text-sm ${status === 'released' ? 'bg-emerald-600 text-white' :
                                        status === 'pending' ? 'bg-yellow-600 text-black' :
                                            'bg-slate-800 text-slate-500'
                                        }`}>{id}</div>
                                    <div className="flex-1">
                                        <div className="font-semibold text-white">{title}</div>
                                        <div className="text-xs text-slate-500 mt-0.5">{proof}</div>
                                    </div>
                                    <div className="text-right shrink-0">
                                        <div className="font-bold text-lg text-white">{amount} ETH</div>
                                        <div className={`text-xs font-medium ${status === 'released' ? 'text-emerald-400' :
                                            status === 'pending' ? 'text-yellow-400' : 'text-slate-600'
                                            }`}>
                                            {status === 'released' ? '✅ Released' : status === 'pending' ? '⏳ Awaiting Proof' : '🔒 Locked'}
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                            <div className="pt-4 border-t border-slate-800">
                                <div className="flex justify-between text-sm text-slate-400 mb-2">
                                    <span>Total Released</span>
                                    <span className="text-emerald-400 font-bold">30 / 100 ETH</span>
                                </div>
                                <div className="h-3 bg-slate-800 rounded-full overflow-hidden">
                                    <motion.div
                                        className="h-full bg-gradient-to-r from-emerald-600 to-emerald-400 rounded-full"
                                        initial={{ width: 0 }}
                                        whileInView={{ width: `${progressWidth}%` }}
                                        viewport={{ once: true }}
                                        transition={{ duration: 1.2, ease: 'easeOut', delay: 0.3 }}
                                    />
                                </div>
                            </div>
                        </div>
                    </AnimatedSection>
                </div>
            </section>

            {/* ── TRANSPARENCY ── */}
            <section className="py-24 px-4 bg-slate-950">
                <div className="max-w-4xl mx-auto">
                    <AnimatedSection className="text-center mb-14">
                        <SectionLabel color="text-cyan-400">Verifiable</SectionLabel>
                        <SectionTitle>Blockchain <span className="text-cyan-400">Transparency</span></SectionTitle>
                    </AnimatedSection>
                    <motion.div
                        className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8"
                        variants={staggerContainer(0.1, 0.1)}
                        initial="hidden"
                        whileInView="show"
                        viewport={{ once: true, amount: 0.1 }}
                    >
                        {[
                            { label: 'Sample Tx Hash', value: '0x7c3d...f2a1', sub: 'Verify on block explorer' },
                            { label: 'Smart Contract', value: '0xCE28...8367', sub: 'Deployed on Localhost 8545' },
                            { label: 'Network', value: 'Hardhat · 31337', sub: '10,000 ETH test accounts' },
                        ].map(({ label, value, sub }) => (
                            <motion.div
                                key={label}
                                variants={fadeUp}
                                whileHover={{ scale: 1.04, borderColor: 'rgba(34,211,238,0.4)' }}
                                className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center cursor-pointer"
                            >
                                <div className="text-xs text-slate-500 mb-2">{label}</div>
                                <div className="font-mono text-cyan-400 font-bold text-sm">{value}</div>
                                <div className="text-xs text-slate-600 mt-2">{sub}</div>
                            </motion.div>
                        ))}
                    </motion.div>
                    <AnimatedSection>
                        <div className="bg-slate-900 border border-cyan-900/40 rounded-2xl p-6 font-mono text-sm text-slate-400 space-y-2">
                            <div className="text-cyan-500 text-xs mb-3 font-sans font-bold tracking-wider uppercase">Live Transaction Log</div>
                            {[
                                { tag: '[DONATE]', color: 'text-emerald-400', msg: '0xf39F...2266 → Campaign: Clean Water · 1.5 ETH · Block #49' },
                                { tag: '[PROOF] ', color: 'text-blue-400', msg: '0xf39F...2266 → Milestone #1 · IPFS: QmAbc...xyz · Block #52' },
                                { tag: '[RELEASE]', color: 'text-purple-400', msg: 'Smart Contract → 0xf39F...2266 · 30 ETH released · Block #53' },
                            ].map(({ tag, color, msg }, i) => (
                                <motion.div
                                    key={i}
                                    initial={{ opacity: 0, x: -12 }}
                                    whileInView={{ opacity: 1, x: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: i * 0.15, duration: 0.4 }}
                                >
                                    <span className={color}>{tag}</span>  {msg}
                                </motion.div>
                            ))}
                        </div>
                    </AnimatedSection>
                </div>
            </section>

            {/* ── COMPARISON ── */}
            <section className="py-24 px-4 bg-gradient-to-b from-slate-950 to-slate-900">
                <div className="max-w-4xl mx-auto">
                    <AnimatedSection className="text-center mb-14">
                        <SectionLabel color="text-rose-400">Why Choose Us</SectionLabel>
                        <SectionTitle>We vs <span className="text-rose-400">Traditional</span></SectionTitle>
                    </AnimatedSection>
                    <AnimatedSection>
                        <div className="overflow-hidden rounded-2xl border border-slate-800">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-slate-800">
                                        <th className="p-5 text-left text-slate-400 font-medium bg-slate-900">Feature</th>
                                        <th className="p-5 text-center text-slate-500 font-medium bg-slate-900/50">Traditional Platform</th>
                                        <th className="p-5 text-center text-rose-400 font-bold bg-rose-950/20">TrustDonation ✨</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-800">
                                    {COMPARISON.map(([feature, traditional, ours], i) => (
                                        <motion.tr
                                            key={feature}
                                            initial={{ opacity: 0 }}
                                            whileInView={{ opacity: 1 }}
                                            viewport={{ once: true }}
                                            transition={{ delay: i * 0.07 }}
                                            className="hover:bg-slate-900/40 transition-colors"
                                        >
                                            <td className="p-5 font-medium text-slate-300">{feature}</td>
                                            <td className="p-5 text-center text-slate-500 text-sm">❌ {traditional}</td>
                                            <td className="p-5 text-center text-emerald-400 text-sm font-medium">✅ {ours}</td>
                                        </motion.tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </AnimatedSection>
                </div>
            </section>

            {/* ── CTA ── */}
            <section className="py-32 px-4 bg-gradient-to-b from-slate-900 to-slate-950 text-center">
                <AnimatedSection className="max-w-3xl mx-auto space-y-6">
                    <motion.div
                        whileHover={{ scale: 1.05 }}
                        className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-rose-500/10 text-rose-400 text-sm border border-rose-500/20 cursor-default"
                    >
                        🚀 Built on Ethereum · Powered by Smart Contracts
                    </motion.div>
                    <h2 className="text-4xl md:text-6xl font-extrabold text-white leading-tight">
                        Start a Transparent<br />
                        <span className="bg-gradient-to-r from-rose-400 to-rose-600 bg-clip-text text-transparent">
                            Fundraiser Today
                        </span>
                    </h2>
                    <p className="text-slate-400 text-lg">Join the future of charitable giving — where every donation leaves a verifiable footprint.</p>
                    <div className="flex flex-wrap justify-center gap-4 pt-4">
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.97 }}
                            onClick={() => onTabChange('browse')}
                            className="px-10 py-4 rounded-full bg-rose-600 hover:bg-rose-500 text-white font-bold text-lg transition-colors shadow-2xl shadow-rose-500/30"
                        >
                            Explore Campaigns
                        </motion.button>
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.97 }}
                            onClick={() => onTabChange('create')}
                            className="px-10 py-4 rounded-full bg-slate-800 hover:bg-slate-700 text-white font-bold text-lg transition-colors border border-slate-700"
                        >
                            Launch a Campaign
                        </motion.button>
                    </div>
                </AnimatedSection>
            </section>
        </div>
    );
}
