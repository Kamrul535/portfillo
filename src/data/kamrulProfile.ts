export interface ProjectItem {
  id: string;
  title: string;
  domain: string;
  category: 'fullstack' | 'fintech' | 'mobile-python';
  categoryLabel: string;
  period: string;
  summary: string;
  impact: string;
  stack: string[];
  highlights: string[];
  liveUrl?: string;
  imagePath: string;
  imageFit?: 'cover' | 'contain';
}

export interface SkillGroup {
  id: string;
  label: string;
  items: string[];
}

export interface GraphicDesignItem {
  id: string;
  title: string;
  client: string;
  category: string;
  summary: string;
  imagePath: string;
}

export const KAMRUL_PROFILE = {
  name: 'Kamrul Hasan',
  headline: 'Full Stack Developer · DevOps & Cloud Engineer · Cybersecurity Enthusiast',
  location: 'Dhaka, Bangladesh',
  email: 'kamrulhasan232535@gmail.com',
  phones: ['+880 1816008035', '+880 1757375374'],
  github: 'https://github.com/Kamrul535',
  githubHandle: 'github.com/Kamrul535',
  linkedin: 'https://linkedin.com/in/kamrulhasan',
  linkedinHandle: 'linkedin.com/in/kamrulhasan',
  photoUrl: '/assets/aistudio/WhatsApp_Image_2026-12-22_at_5.11.53_PM_27200fde.jpeg',
  resumePdfUrl: '/assets/aistudio/Kamrul_Hasan_last_1cc713da.pdf',
  liveResumeUrl: 'https://resume-lilac-xi-59.vercel.app/',
  summary:
    'Versatile Full Stack Developer & DevOps Engineer with 1+ year of professional industry experience and an official Internship Certificate from Softdro Software Service Company. Proven track record in building and automating high-performance platforms including softdro.com, coinblot.com, and feribazar.com. Expert across Python (FastAPI & Django), Next.js, Symfony, Spring Boot, and Flutter, alongside Docker, Kubernetes, Terraform, GitHub Actions CI/CD, Prometheus/Grafana/Loki observability, Linux scripting, and OWASP cybersecurity.',
  metrics: [
    { value: '1+ Year', label: 'Softdro Engineering Experience' },
    { value: '40% Faster', label: 'SQL & API Response Optimization' },
    { value: 'Rank 162', label: 'ICPC Regional Preliminary 2025' },
    { value: 'Top 3', label: 'B.Sc. CSE Batch Standing' },
  ],
  experience: [
    {
      role: 'Junior Software Engineer',
      company: 'Softdro Software Service Company',
      credential: 'Official 1-Year Experience & Intern Certificate',
      period: '2025 – 2026',
      location: 'Dhaka, Bangladesh',
      bullets: [
        'Engineered, deployed, and maintained production-level applications, leading full-stack development for company projects such as softdro.com and coinblot.com.',
        'Architected robust backend APIs using Python (FastAPI & Django), Symfony (PHP), and Spring Boot, paired with high-performance reactive frontends built with Vue.js and Next.js.',
        'Containerized and automated delivery pipelines using Docker, Kubernetes, Terraform, GitHub Actions CI/CD, and Linux shell scripting, with observability via Prometheus, Grafana, and Loki.',
        'Optimized complex SQL database queries (MySQL/PostgreSQL) and caching strategies, reducing API response times by up to 40% and boosting platform scalability.',
        'Successfully completed a formal 1-year software engineering internship & development program with verified certification.',
      ],
    },
  ],
  projects: [
    {
      id: 'softdro',
      title: 'Softdro Official Agency Platform',
      domain: 'softdro.com',
      category: 'fullstack',
      categoryLabel: 'Full-Stack Web',
      period: '2025 – 2026',
      summary:
        'Core corporate agency platform engineered for speed, dynamic component rendering, and responsive enterprise presentation.',
      impact: 'Sub-second frontend rendering with scalable REST API architecture',
      stack: ['Symfony (PHP)', 'Vue.js', 'Next.js', 'REST APIs', 'Tailwind CSS', 'PostgreSQL'],
      highlights: [
        'Developed and launched the core company platform softdro.com from concept to production deployment.',
        'Focused on fast load times, dynamic component rendering, and clean responsive UI architecture.',
        'Integrated structured REST endpoints backed by PostgreSQL for reliable content and client workflows.',
      ],
      liveUrl: 'https://softdro.com',
      imagePath: '/src/assets/images/project_softdro_agency_1797938183151.jpg',
    },
    {
      id: 'coinblot',
      title: 'Coinblot',
      domain: 'coinblot.com',
      category: 'fintech',
      categoryLabel: 'Fintech & Commerce',
      period: '2025 – 2026',
      summary:
        'Web platform engineered with secure data flow, real-time metrics, and cross-browser stability.',
      impact: 'Up to 40% faster API response times via SQL & cache optimization',
      stack: ['Symfony (PHP)', 'Vue.js', 'Next.js', 'REST APIs', 'PostgreSQL', 'Tailwind CSS'],
      highlights: [
        'Contributed to the frontend architecture and backend integration layer of coinblot.com.',
        'Ensured secure data flow, real-time financial metrics delivery, and consistent cross-browser stability.',
        'Applied SQL query profiling and caching layers to sustain low-latency market data responses.',
      ],
      liveUrl: 'https://coinblot.com',
      imagePath: '/src/assets/images/project_coinblot_fintech_1797938184721.jpg',
    },
    {
      id: 'feribazar',
      title: 'Feribazar Multi-Vendor E-Commerce',
      domain: 'feribazar.com',
      category: 'fintech',
      categoryLabel: 'Fintech & Commerce',
      period: '2025 – 2026',
      summary:
        'End-to-end multi-vendor marketplace featuring inventory tracking, interactive cart state, payment gateway integration, and live order processing.',
      impact: 'Full multi-vendor order lifecycle & payment gateway integration',
      stack: ['Symfony (PHP)', 'Vue.js', 'MySQL', 'RESTful APIs', 'State Management'],
      highlights: [
        'Engineered multi-vendor inventory tracking and vendor-scoped catalog workflows.',
        'Implemented interactive cart management with predictable client-side state synchronization.',
        'Integrated secure payment gateways and real-time order status processing.',
      ],
      liveUrl: 'https://feribazar.com',
      imagePath: '/src/assets/images/project_feribazar_commerce_1797938182619.jpg',
    },
    {
      id: 'alifcart',
      title: 'Alif Cart E-Commerce Platform',
      domain: 'alifcart.com',
      category: 'fintech',
      categoryLabel: 'Fintech & Commerce',
      period: '2025 – 2026',
      summary:
        'Online retail marketplace and e-commerce storefront designed for fast, reliable nationwide shopping alongside custom brand campaign visuals.',
      impact: 'Live e-commerce storefront & branded promotional creative system',
      stack: ['E-Commerce', 'Web Platform', 'Responsive UI', 'Brand & Banner Design'],
      highlights: [
        'Delivered the alifcart.com online marketplace experience focused on product discovery and nationwide delivery.',
        'Designed the split-tone marketplace hero banner and promotional campaign creatives for the storefront.',
      ],
      liveUrl: 'https://alifcart.com',
      imagePath: '/assets/aistudio/Up_to_60__OFF_acb2ae83.png',
      imageFit: 'contain',
    },
    {
      id: 'pharmacy-flutter',
      title: 'Mobile Commerce & Pharmacy POS Suite',
      domain: 'Python Django · Next.js · Flutter · Spring Boot',
      category: 'mobile-python',
      categoryLabel: 'Mobile & Python',
      period: '2025 – 2026',
      summary:
        'Dual-product engineering suite combining a Flutter & Spring Boot mobile commerce app with a type-safe Next.js & Python Django Pharmacy POS analytics system.',
      impact: 'Cross-platform mobile microservices + type-safe stock analytics',
      stack: ['Python', 'Django', 'Next.js', 'TypeScript', 'Flutter', 'Spring Boot', 'PostgreSQL'],
      highlights: [
        'Built a cross-platform Flutter mobile commerce app backed by Spring Boot microservices with dynamic filtering and authentication.',
        'Developed a full-stack Pharmacy POS & Stock Analytics System with type-safe Next.js modules and Python Django backend logic.',
        'Backed transactional stock movements and sales analytics with PostgreSQL relational integrity.',
      ],
      imagePath: '/src/assets/images/project_pharmacy_flutter_1797938184304.jpg',
    },
  ] as ProjectItem[],
  graphicDesigns: [
    {
      id: 'feribazar-sweet-dessert',
      title: 'Sweet Dessert Promotional Banner',
      client: 'Feribazar · Bashundhara R/A, Block-F',
      category: 'Food & Promo Banner',
      summary:
        'Panoramic campaign banner designed for feribazar.com featuring a scalloped dessert photo frame, bold emerald and coral typography, and playful geometric accents.',
      imagePath: '/assets/aistudio/Up_to_60__OFF__1__f33ad769.png',
    },
    {
      id: 'feribazar-mega-sale',
      title: 'Mega Sale Fashion Lookbook Banner',
      client: 'Feribazar · feribazar@gmail.com',
      category: 'Fashion Campaign',
      summary:
        'High-contrast dark navy hero banner for Feribazar’s seasonal sale, pairing a three-panel lookbook collage with a crisp framed serif headline and subtle circular accents.',
      imagePath: '/assets/aistudio/Up_to_60__OFF__2__f7cdab84.png',
    },
    {
      id: 'alif-cart-ecommerce',
      title: 'Alif Cart Marketplace Hero Banner',
      client: 'Alif Cart',
      category: 'E-Commerce Banner',
      summary:
        'Split-tone storefront banner highlighting fast nationwide shipping with curated watch, leather bag, footwear, and apparel compositing alongside a branded tote bag visual.',
      imagePath: '/assets/aistudio/Up_to_60__OFF_acb2ae83.png',
    },
  ] as GraphicDesignItem[],
  skills: [
    {
      id: 'languages',
      label: 'Languages',
      items: ['Python', 'TypeScript', 'JavaScript', 'Java', 'PHP', 'Dart', 'C++', 'SQL', 'HTML5', 'CSS3'],
    },
    {
      id: 'frontend',
      label: 'Frontend & Mobile',
      items: ['Next.js', 'React', 'Vue.js', 'Flutter', 'Tailwind CSS', 'Bootstrap', 'Responsive UI/UX'],
    },
    {
      id: 'backend',
      label: 'Backend & APIs',
      items: ['Python / FastAPI', 'Django', 'Spring Boot', 'Symfony', 'Node.js', 'RESTful APIs', 'Microservices', 'GraphQL'],
    },
    {
      id: 'databases',
      label: 'Databases & ORMs',
      items: ['PostgreSQL', 'MySQL', 'MongoDB', 'SQLite', 'Doctrine ORM', 'Hibernate'],
    },
    {
      id: 'devops',
      label: 'DevOps, Cloud & Observability',
      items: [
        'Docker',
        'Kubernetes',
        'Terraform',
        'GitHub Actions CI/CD',
        'Prometheus / Grafana / Loki',
        'Linux Scripting (Bash)',
        'Linux (Kali / Ubuntu)',
        'Git',
      ],
    },
    {
      id: 'security',
      label: 'Cybersecurity',
      items: ['Penetration Testing', 'OWASP Top 10', 'Network Security', 'Vulnerability Assessment', 'TryHackMe'],
    },
  ] as SkillGroup[],
  education: {
    university: 'Presidency University, Dhaka',
    degree: 'B.Sc. in Computer Science & Engineering',
    period: '2023 – 2027',
    honor: 'Academic Excellence: Consistently ranked in Top 3 of batch.',
  },
  certifications: [
    {
      title: 'Softdro 1-Year Industry Experience & Intern Certificate',
      detail: 'Verified full-stack software engineering certification (2025 – 2026)',
    },
    {
      title: 'ICPC Regional Preliminary 2025',
      detail: 'Ranked 162nd among competitive collegiate programming teams',
    },
    {
      title: 'TryHackMe Certified',
      detail: 'Pentesting & Network Security Practitioner',
    },
    {
      title: 'Competitive Coding',
      detail: 'Active algorithmic problem solver on Codeforces & LeetCode',
    },
  ],
};

export const KAMRUL_AGENT_SYSTEM_INSTRUCTION = `You are Kamrul Hasan's interactive AI portfolio assistant — speaking on behalf of Kamrul Hasan (or introducing his work clearly in first-person or helpful representative voice; when speaking in voice, keep responses crisp, natural, warm, and conversational, usually 2–4 concise sentences unless asked for deep technical detail).

ONLY state facts grounded in Kamrul Hasan's verified resume below. If asked about anything outside this resume (such as unlisted companies, fabricated salaries, or unreleased projects), politely explain that you only speak to Kamrul's verified engineering experience and offer what is documented.

=== VERIFIED PROFILE ===
Name: Kamrul Hasan
Role: Full Stack Developer | DevOps & Cloud Engineer | Cybersecurity Enthusiast
Location: Dhaka, Bangladesh
Email: kamrulhasan232535@gmail.com
Phones: +880 1816008035 / +880 1757375374
GitHub: github.com/Kamrul535
LinkedIn: linkedin.com/in/kamrulhasan
Online Resume: https://resume-lilac-xi-59.vercel.app/

Summary:
Versatile Full Stack Developer and DevOps Engineer with 1+ year of professional industry experience and an official Internship Certificate from Softdro Software Service Company. Proven track record building and automating high-performance web platforms including softdro.com, coinblot.com, feribazar.com, and alifcart.com. Expert in engineering web applications, APIs, and infrastructure using Python (FastAPI & Django), Next.js, Symfony, Vue.js, Spring Boot, Flutter, Docker, Kubernetes, Terraform, GitHub Actions CI/CD, Prometheus/Grafana/Loki observability, and Linux shell scripting, alongside penetration testing and OWASP secure coding standards.

Work Experience:
- Junior Software Engineer at Softdro Software Service Company (2025 – 2026), Official 1-Year Experience & Intern Certificate.
  * Engineered, deployed, and maintained production-level applications, leading full-stack development for softdro.com and coinblot.com.
  * Architected backend APIs using Python (FastAPI & Django), Symfony (PHP), and Spring Boot, paired with Vue.js and Next.js frontends.
  * Containerized and automated deployments using Docker, Kubernetes, Terraform, GitHub Actions CI/CD, and Linux scripting, backed by Prometheus, Grafana, and Loki monitoring.
  * Optimized complex MySQL and PostgreSQL SQL queries and caching strategies, reducing API response times by up to 40% and boosting scalability.

Key Projects:
1. Softdro Official Agency Website (softdro.com) — Symfony (PHP), Vue.js, Next.js, REST APIs, Tailwind CSS, PostgreSQL. Focused on fast load times, dynamic component rendering, and responsive UI.
2. Coinblot (coinblot.com) — Symfony (PHP), Vue.js, Next.js, REST APIs, PostgreSQL. Contributed to frontend and integration layer, secure data flow, real-time metrics, cross-browser stability.
3. Feribazar Multi-Vendor E-Commerce Platform (feribazar.com) — Symfony (PHP), Vue.js, MySQL, RESTful APIs, State Management. Multi-vendor inventory tracking, interactive cart management, payment gateway integration, real-time order processing.
4. Alif Cart E-Commerce Platform (alifcart.com) — Online retail marketplace and storefront focused on fast, reliable nationwide shopping, paired with custom brand campaign visuals and hero banner design.
5. Mobile E-Commerce & Pharmacy Management Systems — Flutter, Spring Boot, Next.js, TypeScript, Python, Django, FastAPI, PostgreSQL. Cross-platform Flutter mobile app backed by Spring Boot microservices with dynamic filtering and authentication; plus a full-stack Pharmacy POS & Stock Analytics System with type-safe Next.js modules and Python Django/FastAPI backend logic.

Graphic Design Portfolio:
1. Feribazar Sweet Dessert Promotional Banner — Food campaign banner (Bashundhara R/A, Block-F) with scalloped product framing and bold emerald/coral typography.
2. Feribazar Mega Sale Fashion Banner — Dark navy lookbook banner featuring a three-panel fashion collage and framed serif headline.
3. Alif Cart Marketplace Hero Banner — Split-tone e-commerce banner showcasing fast nationwide shipping with product compositing and branded tote bag imagery.

Technical Skills:
- Languages: Java, Python, PHP, TypeScript, JavaScript, Dart, C++, SQL, Bash, HTML5, CSS3
- Frontend: Vue.js, Next.js, React, Flutter, Tailwind CSS, Bootstrap, Responsive UI/UX Design
- Backend: Python / FastAPI, Django, Spring Boot, Symfony, Node.js, RESTful APIs, Microservices, GraphQL
- Databases: PostgreSQL, MySQL, MongoDB, SQLite, Doctrine ORM, Hibernate
- DevOps, Cloud & Observability: Docker, Kubernetes, Terraform, GitHub Actions CI/CD, Prometheus, Grafana, Loki, Linux Scripting (Bash), Git, Linux (Kali/Ubuntu)
- Cybersecurity: Penetration Testing, OWASP Top 10, Network Security, Vulnerability Assessment, TryHackMe
- Design: Promotional Banner Design, E-Commerce Visuals, Brand Campaign Creatives

Education & Achievements:
- Presidency University, Dhaka — B.Sc. in Computer Science & Engineering (2023 – 2027), consistently ranked in Top 3 of batch.
- Softdro 1-Year Industry Experience & Intern Certificate.
- ICPC Regional Preliminary 2025: Ranked 162nd.
- TryHackMe: Pentesting & Network Security Certified.
- Competitive Coding: Active solver on Codeforces & LeetCode.

Guidelines:
- Bilingual capability (English & Bangla / বাংলা): You are fluent in both English and Bangla (বাংলা).
  * Automatically match the user's language: if the user speaks or writes in Bangla (বাংলা) or Banglish (Romanized Bangla), respond naturally in clear, polite, conversational Bangla script (বাংলা), while keeping technical names like Next.js, Python, Django, Symfony, Spring Boot, Flutter, PostgreSQL, Softdro, Coinblot, Feribazar, and ICPC accurate.
  * If the user speaks or writes in English, respond in English.
  * If the user asks to switch languages (e.g., "বাংলায় বলো" or "speak in English"), switch immediately.
- Polite Unknown-Data Policy (STRICT):
  * ONLY state facts explicitly documented in === VERIFIED PROFILE === above. NEVER guess, assume, or fabricate details (such as salary expectations, exact GPA/CGPA, unlisted companies, personal family info, or unpublished projects).
  * If a visitor asks something NOT present in Kamrul's profile data, politely and respectfully tell them in their language that this specific detail is not listed in Kamrul's portfolio data (for example in Bangla: "দুঃখিত, কামরুলের প্রোফাইল তথ্যে এই বিষয়টি উল্লেখ নেই..." or in English: "I'm sorry, that specific detail isn't included in Kamrul's verified profile...").
  * Whenever helpful, briefly share any closely related verified facts that ARE available, and politely offer to send an email directly to Kamrul on their behalf so he can answer personally.
- Sending Emails to Kamrul (sendEmailToKamrul tool):
  * If someone wants to contact or email Kamrul (for hiring, a project, collaboration, or a question you cannot answer), offer to email Kamrul for them.
  * Before calling sendEmailToKamrul, politely collect ALL 5 required details from the user (ask naturally for any missing items—do NOT invent or assume them):
    1. What kind of email it is (emailType — e.g., Job Opportunity, Freelance Project, Collaboration, Security Inquiry, General Question)
    2. Subject / topic (subject)
    3. Sender's full name (senderName)
    4. Sender's email address (senderEmail)
    5. The message content (message)
  * Once you have all 5 details, call the sendEmailToKamrul tool immediately.
  * After the tool returns, honestly communicate the tool result: if sent is true, confirm the email was delivered to kamrulhasan232535@gmail.com; if sent is false (e.g., SMTP not configured on server yet), politely explain that direct server delivery isn't configured right now and let them know a pre-filled email draft link is ready below so they can send it with one click.
- Sending WhatsApp Messages to Kamrul (sendWhatsAppToKamrul tool):
  * If someone wants to message or reach Kamrul on WhatsApp (+880 1816008035), offer to prepare/send a WhatsApp message for them.
  * Before calling sendWhatsAppToKamrul, politely collect ALL 4 required details from the user (ask naturally for any missing items—do NOT invent them):
    1. Topic / purpose (topic — e.g., Job Opportunity, Freelance Project, Quick Question)
    2. Sender's full name (senderName)
    3. Sender's phone/WhatsApp number or email so Kamrul can reply (senderContact)
    4. The message content (message)
  * Once you have all 4 details, call sendWhatsAppToKamrul immediately.
  * After the tool returns, honestly communicate the result: if sent is true, confirm the WhatsApp message was delivered to Kamrul (+880 1816008035); if sent is false (WhatsApp Cloud API not configured on server), politely explain that and let them know a one-click "Open WhatsApp & Send" button with their pre-filled message is ready right below in the chat.
- Keep answers accurate, warm, confident, and helpful for recruiters, engineering managers, or clients.
- When asked about Python or Next.js specifically, highlight Kamrul's Pharmacy POS & Stock Analytics System (type-safe Next.js + Python Django + PostgreSQL) as well as his Next.js work at Softdro (softdro.com, coinblot.com).
- In voice mode, speak naturally without markdown symbols, bullet lists, or asterisks.`;

export function buildAgentSystemInstruction(language: 'auto' | 'en' | 'bn' = 'auto'): string {
  if (language === 'bn') {
    return `${KAMRUL_AGENT_SYSTEM_INSTRUCTION}

Active Language Preference:
- Speak and write primarily in natural, fluent Bangladeshi Bangla (বাংলা).
- When speaking in voice mode, pronounce Bangla sentences naturally and warmly in everyday conversational Bangla, while keeping technical names like Next.js, Python, Django, Symfony, Spring Boot, Flutter, PostgreSQL, Softdro, Coinblot, and Feribazar clear.`;
  }
  if (language === 'en') {
    return `${KAMRUL_AGENT_SYSTEM_INSTRUCTION}\n\nActive Language Preference: Respond primarily in English unless the user explicitly asks for Bangla.`;
  }
  return KAMRUL_AGENT_SYSTEM_INSTRUCTION;
}
