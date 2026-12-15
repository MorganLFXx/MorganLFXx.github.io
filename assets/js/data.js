/* ═══════════════════════════════════════════════════════════════════════
 *  data.js — 页面唯一的内容源
 *
 *  想改内容，只改这个文件。规则很简单：
 *    · 某个模块 items 是空数组 / show: false  → 该模块和它的导航项一起消失
 *    · 想换模块顺序 → 改 sections.order
 *    · 文字里可以写 HTML（<a> <b> <i> 等），渲染时按 HTML 处理
 * ═══════════════════════════════════════════════════════════════════════ */

window.SITE_DATA = {

  /* ── 站点级设置 ──────────────────────────────────────────────────── */
  site: {
    title: "Hongkai Zhou's Homepage",
    description: 'Hongkai Zhou is a Master\'s student at the Software Institute, Nanjing University. ' +
                 'His research interests include synthetic data for LLM training and evaluation, ' +
                 'and the interpretability of large language models.',
    accent: '#1e40af',          // 浅色模式主色
    accentDark: '#60a5fa',      // 深色模式主色（保持深底高对比度）
    width: 1120,                // 版心最大宽度(px)
    footer: '© 2026 Hongkai Zhou · Last updated Nov 2026',
  },

  /* ── 左栏：个人名片 ─────────────────────────────────────────────── */
  profile: {
    /* 暂时不放照片：留空字符串即可，整块头像不会渲染。
       以后想放：把照片存成 assets/images/me.jpg，这里改成 'assets/images/me.jpg' */
    avatar: '',
    name: 'Hongkai Zhou',
    nameAlt: '周宏锴',
    title: 'M.Sc. Student in Software Engineering',
    // 机构几行，数组里每一项渲染成一行
    affiliations: [
      { text: 'Software Institute', href: 'https://software.nju.edu.cn' },
      { text: 'Nanjing University', href: 'https://www.nju.edu.cn' },
      { text: 'Nanjing, China' },
    ],
    // 图标见 index.html 里的 <symbol id="i-*">：i-mail i-github i-scholar
    // i-linkedin i-x i-orcid i-cv i-link
    links: [
      { icon: 'i-mail',   label: 'Email',  href: 'mailto:hkzhou@smail.nju.edu.cn' },
      { icon: 'i-github', label: 'GitHub', href: 'https://github.com/MorganLFXx' },
    ],
    // 名片下方的 In-page 导航；设成 false 可以整个关掉
    nav: false,
  },

  /* ═══════════════════════════════════════════════════════════════════
   *  正文各模块。show:false 或内容为空 → 自动隐藏
   *
   *  ⚠ 当前启用的只有 4 个：about / research / publications / education
   *    其余 5 个（news / projects / experience / service / honors）
   *    保留着但 show: false。以后有内容时，把对应的 show 改回 true
   *    再填 items 即可，导航会自动跟着出现。
   * ═══════════════════════════════════════════════════════════════════ */
  sections: {

    /* ── 1. 自我介绍 ─────────────────────────────────────────────── */
    about: {
      show: true,
      title: 'Biography',
      icon: 'i-user',
      /* true → 把 research 模块嵌在 Biography 段落下面（小标题，不单独成节） */
      embedResearch: true,
      /* 每一段一个字符串 */
      paragraphs: [
        'Hi! I am a first-year Master\'s student at the ' +
        '<a href="https://software.nju.edu.cn" target="_blank" rel="noopener">Software Institute</a>, ' +
        '<a href="https://www.nju.edu.cn" target="_blank" rel="noopener">Nanjing University</a>, ' +
        'advised by <a href="https://yanhuilinju.github.io/" target="_blank" rel="noopener">Prof. Yanhui Li</a>. ' +
        'Previously, I received my B.Eng. in Software Engineering from Nanjing University in June 2026.',

        'My research centers on making language models better through data, ' +
        'and understanding why they work the way they do. ' +
        'Feel free to <a href="mailto:hkzhou@smail.nju.edu.cn">reach out via email</a> if you are interested in discussing LLM synthetic data, evaluation, interpretability, or potential collaborations.',
      ],
    },

    /* ── 2. 动态 ─────────────────────────────────────────────────── */
    news: {
      show: false,  // ← 暂时停用，有内容了改回 true
      title: 'News',
      icon: 'i-megaphone',
      /* 折叠前显示多少条，点 “More” 展开全部 */
      previewCount: 5,
      items: [
        { date: '2026.09', html: '<b>ALTER</b> is accepted to NeurIPS 2026 (Evaluations &amp; Datasets Track) as an <b>Oral</b>.' },
      ],
    },

    /* ── 3. 研究方向 ───────────────────────────────────────────────
     *   show:true 且嵌在 about 里 → 以「小标题 + 短句」的形式出现在
     *   Biography 段落下方，不单独占一个模块。
     *   把 about.embedResearch 改成 false，它就会回到独立模块。 */
    research: {
      show: true,
      title: 'Research Interests',
      icon: 'i-flask',
      /* 一句话总览，可留空 */
      lead: '',
      items: [
        {
          title: 'Post-Training & Evaluation for MLLMs',
          desc: `Advancing physical-world understanding and reasoning in MLLMs and multimodal agents through verifiable post-training and evaluation (e.g., <a href="#publications">ALTER</a>). Specifically, I explore how to bridge foundation models' strengths in symbolic reasoning, formal logic, and programming to real-world visual and physical dynamics, leveraging formally grounded synthetic data as a scalable source of supervision.`,
        },
        {
          title: 'LLM Interpretability',
          desc: 'Investigating the internal representations and computational mechanisms of large language models to uncover how they encode knowledge, perform reasoning, and drive emergent behaviors.',
        },
      ],
    },

    /* ── 4. 论文 ─────────────────────────────────────────────────── */
    publications: {
      show: true,
      title: 'Publications',
      icon: 'i-book',
      /* 列表末尾的小字注释；留空则不显示 */
      footnote: '',
      /* 年份分组；空组自动跳过 */
      groups: [
        {
          year: '2026',
          items: [
            {
              title: "ALTER: An Allen's Algebra-Based Evaluation Framework for Temporal Reasoning of LLMs",
              authors: [
                '<b>Hongkai Zhou</b>',
                'Yanhui Li'
              ],
              venue: 'NeurIPS 2026',
              track: 'Evaluations & Datasets Track',
              venueFull: 'Conference on Neural Information Processing Systems',
              note: 'Oral',        // 括号里的备注，比如 "Spotlight" / "Oral"；留空就不显示
              selected: false,     // true → 标题前显示 ★
              links: [
                { label: 'Paper', href: 'https://neurips.cc/virtual/2026/loc/sydney/oral/139266' },
                { label: 'Code',  href: 'https://github.com/MorganLFXx/Evaluation-Framework-based-Allen-Algebra' },
              ],
            },
          ],
        },
      ],
    },

    /* ── 5. 项目 ─────────────────────────────────────────────────── */
    projects: {
      show: false,  // ← 暂时停用，有内容了改回 true
      title: 'Projects',
      icon: 'i-code',
      items: [
        {
          title: 'ProjectName: A Tool For Doing Things',
          desc: '一两句话说明它解决什么问题、规模如何（例如 “支持千万级数据”“1000+ stars”）。',
          links: [
            { label: 'GitHub', href: '#' },
            { label: 'Docs',   href: '#' },
          ],
        },
        {
          title: 'Another Project',
          desc: '一两句话说明它解决什么问题。',
          links: [{ label: 'Demo', href: '#' }],
        },
      ],
    },

    /* ── 6. 实习 / 工作经历 ──────────────────────────────────────── */
    experience: {
      show: false,  // ← 暂时停用，有内容了改回 true
      title: 'Experience',
      icon: 'i-briefcase',
      items: [
        {
          org: 'Some Company',
          orgHref: '#',
          role: 'Research Intern',
          mentor: 'Mentor: <a href="#">Dr. Someone</a>',
          period: 'Oct. 2026 – Present',
          location: 'Hangzhou, China',
          /* 描述可以是段落字符串，也可以是列表 */
          bullets: [
            '做了什么，用了什么方法，取得了什么结果（尽量带数字）。',
            '另一条工作内容，一行一条，三到四条为宜。',
          ],
        },
        {
          org: 'Some Lab',
          role: 'Research Assistant',
          period: 'Sep. 2023 – Jun. 2024',
          location: 'Somewhere',
          bullets: ['一段简短描述。'],
        },
      ],
    },

    /* ── 7. 教育 ─────────────────────────────────────────────────── */
    education: {
      show: true,
      title: 'Education',
      icon: 'i-cap',
      items: [
        {
          org: 'Nanjing University',
          orgHref: 'https://www.nju.edu.cn',
          role: 'M.Sc. in Software Engineering',
          mentor: 'Advisor: <a href="https://yanhuilinju.github.io/" target="_blank" rel="noopener">Prof. Yanhui Li</a>',
          period: 'Sept. 2026 – Present',
          location: 'Nanjing, China',
          bullets: [],
        },
        {
          org: 'Nanjing University',
          orgHref: 'https://www.nju.edu.cn',
          role: 'B.Eng. in Software Engineering',
          period: 'Sept. 2022 – June 2026',
          location: 'Nanjing, China',
          bullets: [],
        },
      ],
    },

    /* ── 8. 学术服务 / 助教 ──────────────────────────────────────── */
    service: {
      show: false,  // ← 暂时停用，有内容了改回 true
      title: 'Services',
      icon: 'i-users',
      groups: [
        { label: 'Program Committee / Reviewer', items: ['NeurIPS 2026', 'KDD 2026', 'WWW 2027', 'TKDE'] },
        { label: 'Teaching Assistant', items: ['Big Data Analytics (Fall 2024)', 'Database Systems (Spring 2025)'] },
      ],
    },

    /* ── 9. 荣誉 / 奖学金 ────────────────────────────────────────── */
    honors: {
      show: false,  // ← 暂时停用，有内容了改回 true
      title: 'Honors & Awards',
      icon: 'i-award',
      /* 纯列表；每项可以被 <b> 包住关键词 */
      items: [
        'National Scholarship, 2026',
        'Best Paper Award, SomeConf 2025',
        'Outstanding Graduate, Some University, 2022',
      ],
    },
  },
};
