/**
 * ProjectHub Translation Strings (English & Myanmar)
 *
 * You can edit any Myanmar (`my`) or English (`en`) string here at any time.
 * Keys must match between `en` and `my` so TypeScript ensures nothing is missed.
 */

export type Language = 'en' | 'my';

export interface TranslationStrings {
  nav: {
    home: string;
    projects: string;
    about: string;
    myLikes: string;
    admin: string;
    profile: string;
    login: string;
    signup: string;
    logout: string;
  };
  hero: {
    status: string;
    titlePrefix: string;
    titleAccent: string;
    subtitle: string;
    exploreCta: string;
    aboutCta: string;
    publishedBuilds: string;
    categoriesCount: string;
    rlsSecured: string;
  };
  home: {
    highlightedTag: string;
    featuredPrefix: string;
    featuredAccent: string;
    viewGallery: string;
    taxonomyTag: string;
    categoryPrefix: string;
    categoryAccent: string;
    recentTag: string;
    latestPrefix: string;
    latestAccent: string;
    allProjects: string;
    noProjectsTitle: string;
    noProjectsDesc: string;
    openGallery: string;
    buildersPrefix: string;
    buildersAccent: string;
    buildersDesc: string;
    github: string;
    learnMore: string;
    contact: string;
  };
  projects: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    allCategories: string;
    sortNewest: string;
    sortMostLiked: string;
    reset: string;
    showing: string;
    of: string;
    projectSingular: string;
    projectPlural: string;
    loadMore: string;
    loading: string;
    emptyTitle: string;
    emptyFilteredDesc: string;
    emptyDefaultDesc: string;
    clearFilters: string;
    inspect: string;
    featured: string;
  };
  about: {
    tag: string;
    title: string;
    body: string;
    frontendTitle: string;
    frontendDesc: string;
    backendTitle: string;
    backendDesc: string;
    academicTitle: string;
    academicDesc: string;
    emailMe: string;
  };
  profile: {
    backToHome: string;
    adminBadge: string;
    memberBadge: string;
    joined: string;
    editProfile: string;
    username: string;
    avatarUrl: string;
    optional: string;
    bio: string;
    bioHint: string;
    bioPlaceholder: string;
    cancel: string;
    saveChanges: string;
    saving: string;
  };
  footer: {
    projects: string;
    about: string;
    admin: string;
  };
}

export const translations: Record<Language, TranslationStrings> = {
  en: {
    nav: {
      home: 'Home',
      projects: 'Projects',
      about: 'About',
      myLikes: 'My Likes',
      admin: 'Admin',
      profile: 'Profile',
      login: 'Log in',
      signup: 'Sign up',
      logout: 'Log out',
    },
    hero: {
      status: 'sys.portfolio // online',
      titlePrefix: 'Engineering builds on',
      titleAccent: 'ProjectHub',
      subtitle:
        'A technical archive of personal, academic, and production software — complete with architecture breakdowns, tech stacks, screenshots, live demos, and source repos.',
      exploreCta: 'Explore Projects',
      aboutCta: 'About & Stack',
      publishedBuilds: 'published builds',
      categoriesCount: 'categories',
      rlsSecured: 'RLS-secured backend',
    },
    home: {
      highlightedTag: '// highlighted',
      featuredPrefix: 'Featured',
      featuredAccent: 'Projects',
      viewGallery: 'View gallery',
      taxonomyTag: '// taxonomy',
      categoryPrefix: 'Browse by',
      categoryAccent: 'Category',
      recentTag: '// recent_commits',
      latestPrefix: 'Latest',
      latestAccent: 'Projects',
      allProjects: 'All projects',
      noProjectsTitle: 'No published projects yet',
      noProjectsDesc:
        'Your Supabase database is connected and ready. Publish your first project from the Admin Dashboard and it will appear here automatically.',
      openGallery: 'Open Gallery',
      buildersPrefix: 'Built for',
      buildersAccent: 'Builders',
      buildersDesc:
        'ProjectHub documents architecture decisions, technical challenges, and lessons learned across full-stack, mobile, and academic builds.',
      github: 'GitHub',
      learnMore: 'Learn more',
      contact: 'Contact',
    },
    projects: {
      title: 'Project Gallery',
      subtitle: 'Browse published projects, filter by category, and sort by newest or most liked.',
      searchPlaceholder: 'Search projects by title...',
      allCategories: 'All Categories',
      sortNewest: 'Newest',
      sortMostLiked: 'Most Liked',
      reset: 'Reset',
      showing: 'Showing',
      of: 'of',
      projectSingular: 'project',
      projectPlural: 'projects',
      loadMore: 'Load more projects',
      loading: 'Loading...',
      emptyTitle: 'No matching projects found',
      emptyFilteredDesc: 'Try adjusting your search term or clearing the category filter.',
      emptyDefaultDesc: 'Once projects are published from the Admin Dashboard, they will show up here.',
      clearFilters: 'Clear filters',
      inspect: 'Inspect →',
      featured: 'Featured',
    },
    about: {
      tag: 'About',
      title: 'The story behind ProjectHub',
      body: "ProjectHub is my personal portfolio and gallery — built to showcase the personal, academic, and professional software projects I've created throughout my coding journey. Visitors can browse everything without an account, inspect screenshots and tech stacks, and jump straight to live demos or repositories.",
      frontendTitle: 'Frontend Engineering',
      frontendDesc: 'Accessible, responsive interfaces using React, TypeScript, and Tailwind CSS.',
      backendTitle: 'Backend & Security',
      backendDesc:
        'PostgreSQL schema design, Row Level Security, storage policies, and atomic database workflows.',
      academicTitle: 'Academic & Side Projects',
      academicDesc: 'Hands-on coursework, prototypes, developer utilities, and continuous learning.',
      emailMe: 'Email Me',
    },
    profile: {
      backToHome: 'Back to Home',
      adminBadge: 'Admin',
      memberBadge: 'Member',
      joined: 'Joined',
      editProfile: 'Edit Profile',
      username: 'Username',
      avatarUrl: 'Avatar URL',
      optional: '(optional)',
      bio: 'Bio',
      bioHint: '(max 500 characters)',
      bioPlaceholder: 'Tell visitors a bit about yourself...',
      cancel: 'Cancel',
      saveChanges: 'Save changes',
      saving: 'Saving...',
    },
    footer: {
      projects: 'Projects',
      about: 'About',
      admin: 'Admin',
    },
  },

  // Edit Myanmar translations freely below!
  my: {
    nav: {
      home: 'ပင်မစာမျက်နှာ',
      projects: 'ပရောဂျက်များ',
      about: 'အကြောင်းအရာ',
      myLikes: 'ကြိုက်နှစ်သက်ခဲ့သော',
      admin: 'စီမံခန့်ခွဲမှု',
      profile: 'ပရိုဖိုင်',
      login: 'အကောင့်ဝင်ရန်',
      signup: 'အကောင့်ဖွင့်ရန်',
      logout: 'ထွက်ရန်',
    },
    hero: {
      status: 'sys.portfolio // အွန်လိုင်း',
      titlePrefix: 'နည်းပညာဖန်တီးမှုများ',
      titleAccent: 'ProjectHub',
      subtitle:
        'ကိုယ်ပိုင်၊ ပညာရေးနှင့် လုပ်ငန်းသုံး ဆော့ဖ်ဝဲပရောဂျက်များကို ဖွဲ့စည်းပုံ၊ နည်းပညာအသုံးပြုမှု၊ ပုံရိပ်များ၊ တိုက်ရိုက်စမ်းသပ်လင့်ခ်နှင့် ကုဒ်များဖြင့် စုစည်းတင်ပြထားသော ပလက်ဖောင်း။',
      exploreCta: 'ပရောဂျက်များကြည့်ရန်',
      aboutCta: 'အကြောင်းနှင့် နည်းပညာ',
      publishedBuilds: 'လွှင့်တင်ပြီး ပရောဂျက်များ',
      categoriesCount: 'အမျိုးအစားများ',
      rlsSecured: 'RLS လုံခြုံရေးစနစ်',
    },
    home: {
      highlightedTag: '// အထူးရွေးချယ်ထားသော',
      featuredPrefix: 'အထူး',
      featuredAccent: 'ပရောဂျက်များ',
      viewGallery: 'အားလုံးကြည့်ရန်',
      taxonomyTag: '// အမျိုးအစားခွဲခြားမှု',
      categoryPrefix: 'အမျိုးအစားအလိုက်',
      categoryAccent: 'ရှာဖွေရန်',
      recentTag: '// နောက်ဆုံးတင်ထားသော',
      latestPrefix: 'နောက်ဆုံးရ',
      latestAccent: 'ပရောဂျက်များ',
      allProjects: 'ပရောဂျက်အားလုံး',
      noProjectsTitle: 'လွှင့်တင်ထားသော ပရောဂျက်မရှိသေးပါ',
      noProjectsDesc:
        'Supabase ဒေတာဘေ့စ် ချိတ်ဆက်ပြီးဖြစ်ပါသည်။ Admin Dashboard မှ ပထမဆုံးပရောဂျက်ကို လွှင့်တင်လိုက်ပါက ဤနေရာတွင် အလိုအလျောက် ပြသမည်ဖြစ်သည်။',
      openGallery: 'ပြခန်းဖွင့်ရန်',
      buildersPrefix: 'ဖန်တီးသူများအတွက်',
      buildersAccent: 'တည်ဆောက်ထားသည်',
      buildersDesc:
        'ProjectHub သည် full-stack၊ mobile နှင့် ပညာရေးပရောဂျက်များ၏ ဒီဇိုင်းဆုံးဖြတ်ချက်များနှင့် သင်ယူခဲ့မှုများကို မှတ်တမ်းတင်ထားပါသည်။',
      github: 'GitHub',
      learnMore: 'ပိုမိုသိရှိရန်',
      contact: 'ဆက်သွယ်ရန်',
    },
    projects: {
      title: 'ပရောဂျက်ပြခန်း',
      subtitle: 'လွှင့်တင်ပြီး ပရောဂျက်များကို အမျိုးအစားအလိုက် စစ်ထုတ်ရှာဖွေပြီး အသစ်ဆုံး သို့မဟုတ် လူကြိုက်အများဆုံးအလိုက် ကြည့်ရှုနိုင်ပါသည်။',
      searchPlaceholder: 'ပရောဂျက်ခေါင်းစဉ်ဖြင့် ရှာဖွေပါ...',
      allCategories: 'အမျိုးအစားအားလုံး',
      sortNewest: 'အသစ်ဆုံး',
      sortMostLiked: 'လူကြိုက်အများဆုံး',
      reset: 'ပြန်လည်စတင်',
      showing: 'ပြသနေသည်',
      of: 'မှ',
      projectSingular: 'ခု',
      projectPlural: 'ခု',
      loadMore: 'ပရောဂျက်များ ထပ်မံကြည့်ရန်',
      loading: 'ခဏစောင့်ပါ...',
      emptyTitle: 'ကိုက်ညီသော ပရောဂျက်မတွေ့ပါ',
      emptyFilteredDesc: 'ရှာဖွေမှုစကားလုံး သို့မဟုတ် အမျိုးအစားစစ်ထုတ်မှုကို ပြောင်းလဲကြည့်ပါ။',
      emptyDefaultDesc: 'Admin Dashboard မှ ပရောဂျက်များ လွှင့်တင်ပြီးပါက ဤနေရာတွင် ပြသပါမည်။',
      clearFilters: 'စစ်ထုတ်မှုရှင်းရန်',
      inspect: 'ကြည့်ရှုရန် →',
      featured: 'အထူး',
    },
    about: {
      tag: 'အကြောင်းအရာ',
      title: 'ProjectHub ၏ နောက်ခံအကြောင်း',
      body: 'ProjectHub သည် ကျွန်ုပ်၏ coding ခရီးတစ်လျှောက် ဖန်တီးခဲ့သော ကိုယ်ပိုင်၊ ပညာရေးနှင့် လုပ်ငန်းသုံး ဆော့ဖ်ဝဲပရောဂျက်များကို ပြသထားသော ပြခန်းဖြစ်ပါသည်။ အကောင့်မလိုဘဲ လွတ်လပ်စွာ ကြည့်ရှုနိုင်ပြီး တိုက်ရိုက်စမ်းသပ်လင့်ခ်နှင့် source code များကို ဝင်ရောက်လေ့လာနိုင်ပါသည်။',
      frontendTitle: 'Frontend နည်းပညာ',
      frontendDesc: 'React၊ TypeScript နှင့် Tailwind CSS ဖြင့် သပ်ရပ်လွယ်ကူသော မျက်နှာပြင်များ တည်ဆောက်မှု။',
      backendTitle: 'Backend နှင့် လုံခြုံရေး',
      backendDesc:
        'PostgreSQL ဒေတာဘေ့စ်ဒီဇိုင်း၊ Row Level Security၊ Storage မူဝါဒများနှင့် လုံခြုံသော လုပ်ဆောင်ချက်များ။',
      academicTitle: 'ပညာရေးနှင့် ကိုယ်ပိုင်ပရောဂျက်များ',
      academicDesc: 'တက္ကသိုလ်သင်ခန်းစာများ၊ စမ်းသပ်ပုံစံငယ်များနှင့် စဉ်ဆက်မပြတ် လေ့လာမှုများ။',
      emailMe: 'အီးမေးလ်ပို့ရန်',
    },
    profile: {
      backToHome: 'ပင်မစာမျက်နှာသို့ ပြန်ရန်',
      adminBadge: 'စီမံခန့်ခွဲသူ',
      memberBadge: 'အဖွဲ့ဝင်',
      joined: 'ပါဝင်သည့်ရက်',
      editProfile: 'ပရိုဖိုင်ပြင်ဆင်ရန်',
      username: 'အသုံးပြုသူအမည်',
      avatarUrl: 'ပရိုဖိုင်ပုံ URL',
      optional: '(မထည့်လည်းရ)',
      bio: 'ကိုယ်ရေးအကျဉ်း',
      bioHint: '(အများဆုံး စာလုံး ၅၀၀)',
      bioPlaceholder: 'သင့်အကြောင်း အနည်းငယ် ရေးသားပါ...',
      cancel: 'မလုပ်တော့ပါ',
      saveChanges: 'ပြောင်းလဲမှုသိမ်းဆည်းရန်',
      saving: 'သိမ်းဆည်းနေသည်...',
    },
    footer: {
      projects: 'ပရောဂျက်များ',
      about: 'အကြောင်းအရာ',
      admin: 'စီမံခန့်ခွဲမှု',
    },
  },
};
