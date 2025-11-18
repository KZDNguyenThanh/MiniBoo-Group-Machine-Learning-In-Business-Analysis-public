"use client";

import { motion } from "framer-motion";
import Particles, { initParticlesEngine } from "@tsparticles/react";
import { loadLinksPreset } from "@tsparticles/preset-links";
import { useEffect, useState } from "react";
import { Cpu, Github, Linkedin, Mail, Target, Rocket, Users, Settings, Compass, ArrowLeft } from "lucide-react";
import Link from "next/link";

const revealUp = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0 },
};
const revealStagger = {
  hidden: { opacity: 0, y: 20 },
  show: (i = 1) => ({
    opacity: 1,
    y: 0,
    transition: { staggerChildren: 0.08, delayChildren: 0.06 * i },
  }),
};

export default function AboutPage() {
  const [init, setInit] = useState(false);
  useEffect(() => {
    initParticlesEngine(async (engine) => await loadLinksPreset(engine))
      .then(() => setInit(true))
      .catch(console.error);
  }, []);
  if (!init) return null;

  return (
    <main className="relative min-h-screen bg-[#0B5CF3] text-white overflow-x-hidden">
      {/* Background Particles */}
      <Particles
        id="tsparticles"
        options={{
          preset: "links",
          background: { color: "#0B5CF3" },
          fpsLimit: 60,
          particles: {
            color: { value: ["#FFFFFF", "#93C5FD"] },
            links: { enable: true, color: "#ffffff", opacity: 0.08, distance: 140 },
            move: { enable: true, speed: 0.5 },
            number: { value: 50 },
            opacity: { value: 0.4 },
            size: { value: { min: 1, max: 3 } },
          },
        }}
        className="absolute inset-0 -z-10"
      />

      {/* Back to Home Button */}
      <Link href="/">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="absolute top-6 left-6 z-20 flex items-center gap-2 px-4 py-2 bg-white/10 border border-white/20 rounded-full backdrop-blur-md hover:bg-white/15 transition-all text-white"
        >
          <ArrowLeft size={18} />
          <span className="text-sm font-medium">Trang chủ</span>
        </motion.button>
      </Link>

      {/* HERO */}
      <motion.section
        className="pt-32 text-center px-6"
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.2 }}
        variants={revealUp}
        transition={{ duration: 0.9, ease: "easeOut" }}
      >
        <motion.h1
          className="text-5xl font-extrabold bg-gradient-to-r from-[#BEE3FF] via-[#72EFDD] to-[#B388EB] bg-clip-text text-transparent"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9 }}
        >
          Về Chúng Tôi
        </motion.h1>

        <motion.p
          className="mt-6 text-white/80 max-w-2xl mx-auto leading-relaxed"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, delay: 0.15 }}
        >
          Nhóm <span className="font-semibold text-[#BEE3FF]">MiniBoo</span> được thành lập trong khuôn khổ
          môn học <b>Machine Learning in Business Analytics</b>. Mục tiêu: xây dựng nền tảng AI giúp doanh
          nghiệp <span className="text-[#72EFDD]">phân tích, dự đoán</span> và <span className="text-[#B388EB]">giữ chân nhân sự</span>.
        </motion.p>
      </motion.section>

      {/* MISSION / VISION */}
      <motion.section
        className="grid md:grid-cols-2 gap-6 max-w-5xl mx-auto mt-20 px-6"
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.15 }}
        variants={revealStagger}
      >
        <GlassCard
          title="Tầm nhìn"
          text="Trở thành nhóm sinh viên tiên phong ứng dụng Machine Learning vào thực tiễn kinh doanh tại Việt Nam."
          icon={<Target className="w-8 h-8 text-[#72EFDD]" />}
          index={0}
        />
        <GlassCard
          title="Sứ mệnh"
          text="Kết hợp AI và phân tích dữ liệu để mang lại giải pháp giữ chân nhân tài cho doanh nghiệp thời đại số."
          icon={<Rocket className="w-8 h-8 text-[#B388EB]" />}
          index={1}
        />
      </motion.section>

      {/* TEAM */}
      <motion.section
        className="max-w-6xl mx-auto mt-24 px-6 text-center"
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.15 }}
      >
        <motion.h2
          className="text-3xl font-bold mb-12 flex items-center justify-center gap-3"
          variants={revealUp}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
        >
          <Users className="w-8 h-8 text-[#BEE3FF]" />
          Thành viên nhóm MiniBoo
        </motion.h2>

        <motion.div
          className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8 justify-items-center"
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
          variants={revealStagger}
        >
          {teamMembers.map((m, i) => (
            <motion.article
              key={m.email}
              className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 w-72 text-center shadow-lg hover:shadow-[0_0_30px_rgba(255,255,255,0.08)] transition"
              variants={revealUp}
            >
              <motion.img
                src={m.avatar}
                alt={m.name}
                className="w-24 h-24 rounded-full mx-auto mb-4 border-2 border-[#BEE3FF]"
                initial={{ scale: 0.96, opacity: 0.7 }}
                whileInView={{ scale: 1, opacity: 1 }}
                viewport={{ once: true }}
              />
              <h3 className="text-lg font-semibold">{m.name}</h3>
              <p className="text-sm text-[#BEE3FF] mb-2">{m.role}</p>
              <p className="text-sm text-white/80 mb-3">{m.desc}</p>
              <div className="flex justify-center gap-4">
                <a href={m.github} target="_blank" className="hover:text-[#BEE3FF]">
                  <Github size={18} />
                </a>
                <a href={m.linkedin} target="_blank" className="hover:text-[#72EFDD]">
                  <Linkedin size={18} />
                </a>
                <a href={`mailto:${m.email}`} className="hover:text-[#B388EB]">
                  <Mail size={18} />
                </a>
              </div>
            </motion.article>
          ))}
        </motion.div>
      </motion.section>

      {/* TECH STACK */}
      <motion.section
        className="max-w-5xl mx-auto mt-24 px-6 text-center"
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.15 }}
      >
        <motion.h2 className="text-3xl font-bold mb-10 flex items-center justify-center gap-3" variants={revealUp}>
          <Settings className="w-8 h-8 text-[#4CC9F0]" />
          Công nghệ sử dụng
        </motion.h2>

        <motion.div
          className="flex flex-wrap justify-center gap-8 opacity-90"
          initial="hidden"
          whileInView="show"
          variants={revealStagger}
          viewport={{ once: true }}
        >
          {techStack.map((tech) => (
            <motion.div
              key={tech}
              whileHover={{ scale: 1.12 }}
              transition={{ type: "spring", stiffness: 220 }}
              className="p-3 bg-white/10 border border-white/20 rounded-xl backdrop-blur-md text-sm font-medium text-[#BEE3FF]"
            >
              {tech}
            </motion.div>
          ))}
        </motion.div>
      </motion.section>

      {/* TIMELINE / CONTACT */}
      <motion.section
        className="max-w-4xl mx-auto mt-24 px-6 mb-24"
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.15 }}
      >
        <motion.h2 className="text-3xl font-bold mb-10 flex items-center gap-3" variants={revealUp}>
          <Compass className="w-8 h-8 text-[#72EFDD]" />
          Hành trình phát triển
        </motion.h2>

        <motion.ul className="border-l border-white/30 pl-6 space-y-6" variants={revealStagger}>
          {timeline.map((t, i) => (
            <motion.li key={t.date + i} className="relative" variants={revealUp}>
              <span className="absolute -left-6 top-0 w-3 h-3 bg-[#BEE3FF] rounded-full" />
              <p className="text-[#BEE3FF] font-semibold">{t.date}</p>
              <p className="text-white/80">{t.event}</p>
            </motion.li>
          ))}
        </motion.ul>

        <motion.div className="mt-16 text-center text-white/80" variants={revealUp}>
          <p>
            Liên hệ nhóm:{" "}
            <a href="mailto:retain360.miniboo@gmail.com" className="text-[#72EFDD] font-semibold">
              retain360.miniboo@gmail.com
            </a>
          </p>
        </motion.div>
      </motion.section>

      {/* FOOTER */}
      <footer className="bg-[#0939A1]/50 py-6 text-center text-sm text-white/70">
        © 2025 Retain360 — MiniBoo Team | Machine Learning in Business Analytics
      </footer>
    </main>
  );
}

/* --- Glass Card Component --- */
function GlassCard({ title, text, icon, index = 0 }: { title: string; text: string; icon?: React.ReactNode; index?: number }) {
  return (
    <motion.div
      variants={revealUp}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true }}
      transition={{ duration: 0.9, delay: index * 0.06 }}
      className="p-8 rounded-2xl bg-white/10 backdrop-blur-lg border border-white/20 shadow-lg text-center md:text-left"
    >
      <div className="flex items-center gap-3 mb-3">
        {icon}
        <h3 className="text-2xl font-bold">{title}</h3>
      </div>
      <p className="text-white/80 leading-relaxed">{text}</p>
    </motion.div>
  );
}

/* --- Data --- */
const teamMembers = [
  {
    name: "Phạm Trần Thanh Tài",
    role: "Leader | Frontend Dev",
    desc: "Thiết kế giao diện, xây dựng UI/UX và kết nối hệ thống Frontend / Backend.",
    avatar: "/img/members/tai.jpg",
    github: "https://github.com/thanh-tai-435",
    linkedin: "#",
    email: "taiptt23416@st.uel.edu.vn", 
  },
  {
    name: "Nguyễn Tuấn Thanh",
    role: "Backend Dev",
    desc: "Phát triển API bằng FastAPI, JWT Auth, quản lý cơ sở dữ liệu MySQL và kết nối hệ thống Frontend / Backend.",
    avatar: "/img/members/thanh.jpg",
    github: "https://github.com/KZDNguyenThanh",
    linkedin: "#",
    email: "thanhnt23416@st.uel.edu.vn",
  },
  {
    name: "Lê Bảo Quốc",
    role: "Data Scientist",
    desc: "Thực hiện phân tích dữ liệu thăm dò, tiền xử lý dữ liệu và viết báo cáo mô hình.",
    avatar: "/img/members/quocle.jpg",
    github: "#",
    linkedin: "#",
    email: "memberB@example.com",
  },
  {
    name: "Nguyễn Thị Hải Linh",
    role: "Documentation & Report",
    desc: "Biên soạn báo cáo, lên ý tưởng và trình bày slide thuyết trình nhóm",
    avatar: "/img/members/linh.jpg",
    github: "#",
    linkedin: "#",
    email: "memberC@example.com",
  },
  {
    name: "Hà Thị Kiều Trang",
    role: "Documentation & Report",
    desc: "Biên soạn báo cáo và trình bày slide thuyết trình nhóm.",
    avatar: "/img/members/trang.jpg",
    github: "#",
    linkedin: "#",
    email: "memberD@example.com",
  },
];

const techStack = [
  "Next.js 15",
  "FastAPI",
  "MySQL",
  "TailwindCSS v4",
  "ShadCN UI",
  "Framer Motion",
  "CatBoost",
  "Recharts",
];

const timeline = [
  { date: "9/2025", event: "Hoàn thiện Frontend và giao diện Landing Page." },
  { date: "10/2025", event: "Tích hợp mô hình ML và triển khai Dashboard HR." },
  { date: "11/2025", event: "Báo cáo đồ án & trình bày kết quả trước hội đồng." },
];
