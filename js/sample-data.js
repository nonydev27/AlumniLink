/**
 * AlumniLink — Centralized Sample / Demo Data Registry
 * Preserves all realistic demo personas, directory records, mentor cards, and dashboard metrics.
 * NOTE FOR BACKEND DEVELOPERS:
 * This registry can be exported directly as database seed fixtures (seed.json) to populate
 * the database with rich test data during initial server deployment.
 */
(function () {
  "use strict";

  window.AlumniLink = window.AlumniLink || {};

  window.AlumniLink.sampleData = {
    // 1. Explore Directory Personas
    exploreAlumni: [
      {
        id: "priya-sharma",
        name: "Priya Sharma",
        initials: "PS",
        avatarTheme: "purple",
        role: "Staff Software Engineer",
        company: "Stripe",
        cohort: 2017,
        industry: "tech-saas-ai",
        skills: ["Distributed Systems", "Career Transitions", "Tech Interviews"],
        location: "San Francisco, CA · Kumasi Chapter Liaison",
        mentorship: "open",
        chapter: "san-francisco",
        isVerified: true,
        roleLabel: "HIRING NOW",
        roleLabelType: "hiring",
        onlineStatus: "online",
        quote: "Passionate about helping first-gen engineers navigate big tech interviews, system design rounds, and career transitions.",
        actions: ["request-mentorship", "message", "view-profile"]
      },
      {
        id: "marcus-vance",
        name: "Marcus Vance",
        initials: "MV",
        avatarTheme: "blue",
        role: "VP, Global Tech Investment",
        company: "Morgan Stanley",
        cohort: 2014,
        industry: "finance",
        skills: ["Venture Capital", "FinTech Strategy", "Resume Critique"],
        location: "New York / London · Global Wall St Affiliate",
        mentorship: "open",
        chapter: "new-york",
        isVerified: true,
        roleLabel: "HIRING NOW",
        roleLabelType: "hiring",
        onlineStatus: "away",
        quote: "Happy to offer 30-min strategy sessions for students exploring high-finance pathways, IB analyst recruiting.",
        actions: ["coffee-chat", "message", "view-profile"]
      },
      {
        id: "elena-rostova",
        name: "Elena Rostova",
        initials: "ER",
        avatarTheme: "teal",
        role: "Senior Product Designer",
        company: "Airbnb",
        cohort: 2019,
        industry: "design",
        skills: ["Design Systems", "Figma Tokens", "Case Studies"],
        location: "Berlin / Remote EU · Design Guild",
        mentorship: "open",
        chapter: "berlin",
        isVerified: true,
        roleLabel: "PORTFOLIO REVIEWER",
        roleLabelType: "reviewer",
        rating: 4.9,
        reviewCount: 35,
        onlineStatus: "online",
        quote: "Dedicated to mentoring aspiring UX designers on crafting compelling case studies, mastering design systems.",
        actions: ["book-review", "message", "view-profile"]
      },
      {
        id: "kwame-mensah",
        name: "Kwame Mensah",
        initials: "KM",
        avatarTheme: "green",
        role: "Principal Infrastructure Architect",
        company: "Paystack / Stripe",
        cohort: 2016,
        industry: "tech-saas-ai",
        skills: ["Cloud Architecture", "Golang", "Distributed Systems"],
        location: "Accra, Ghana · Lead Tech Chapter Chair",
        mentorship: "open",
        chapter: "kumasi-accra",
        isVerified: true,
        roleLabel: "KNUST ALUM OF YEAR",
        roleLabelType: "award",
        onlineStatus: "online",
        quote: "Mentoring students building distributed cloud applications and preparing for African engineering scale.",
        actions: ["request-mentorship", "connect", "view-profile"]
      },
      {
        id: "sofia-reyes",
        name: "Dr. Sofia Reyes",
        initials: "SR",
        avatarTheme: "coral",
        role: "Junior Doctor & Researcher",
        company: "NHS Trust / Oxford Academic",
        cohort: 2020,
        industry: "healthcare",
        skills: ["Clinical Research", "UK Placements", "Bioethics"],
        location: "London & Oxford, UK · Alumni Med Society",
        mentorship: "open",
        chapter: "london",
        isVerified: true,
        roleLabel: "MEDICAL MENTORSHIP",
        roleLabelType: "medical",
        onlineStatus: "away",
        quote: "Assisting biomedical and health science graduates with UK clinical fellowship applications, PLAB prep, and research.",
        actions: ["send-note", "connect", "view-profile"]
      },
      {
        id: "amara-okafor",
        name: "Amara Okafor",
        initials: "AO",
        avatarTheme: "navy",
        role: "Product Lead (Discovery & Growth)",
        company: "Spotify",
        cohort: 2018,
        industry: "tech-saas-ai",
        skills: ["Agile Product", "Growth Metrics", "Media Tech"],
        location: "Stockholm / Lagos · Nordic-African Tech",
        mentorship: "open",
        chapter: "stockholm",
        isVerified: true,
        roleLabel: "FEATURED MENTOR",
        roleLabelType: "featured",
        matchPercentage: 94,
        onlineStatus: "online",
        quote: "Coaching students on moving from raw engineering or analytics into customer-obsessed, high-autonomy product roles.",
        actions: ["request-mentorship", "message", "view-profile"]
      }
    ],

    // 2. Mentorship Hub Suggestions & Available Mentors
    recommendedMentors: [
      {
        id: "kofi-boateng-rec",
        name: "Kofi Boateng",
        initials: "KB",
        avatarTheme: "blue",
        matchScore: "98% match",
        role: "ML Researcher · Google Ghana",
        cohort: "BSc CS ’20",
        reason: "Illustrative reason: your interests include machine learning, and Kofi works in ML research."
      },
      {
        id: "amara-okafor-rec",
        name: "Amara Okafor",
        initials: "AO",
        avatarTheme: "coral",
        matchScore: "95% match",
        role: "Staff Product Lead · Spotify",
        cohort: "BSc CS ’17",
        reason: "Illustrative reason: Amara works in product and has experience reviewing early-career portfolios."
      },
      {
        id: "kwame-mensah-rec",
        name: "Kwame Mensah",
        initials: "KM",
        avatarTheme: "navy",
        matchScore: "94% match",
        role: "Senior Full-Stack · Paystack",
        cohort: "BSc CS ’19",
        reason: "Illustrative reason: Kwame's work spans software engineering and distributed systems."
      }
    ],

    availableMentors: [
      {
        id: "akosua-agyeman",
        name: "Akosua Agyeman",
        initials: "AA",
        avatarTheme: "one",
        role: "Lead Product Manager · Flutterwave",
        meta: "BSc Computer Engineering · Class of 2018",
        experience: "7 yrs exp",
        rating: "4.98",
        reviews: 34,
        availability: "Tuesday, 3:30 PM GMT",
        isAvailableSoon: true,
        bio: "Scaling digital payment systems across high-growth corridors. Passionate about helping students land their first APM and tech roles.",
        tags: ["FinTech", "Product Strategy", "APM Prep", "UX Research"],
        programmes: ["computer-science", "engineering"],
        expertise: ["tech-ai", "business-startups", "finance", "engineering"],
        location: "accra"
      },
      {
        id: "kwame-mensah-mentor",
        name: "Kwame Mensah",
        initials: "KM",
        avatarTheme: "two",
        role: "Senior Full-Stack Engineer · Paystack",
        meta: "BSc Computer Science · Class of 2019",
        experience: "6 yrs exp",
        rating: "5.00",
        reviews: 29,
        availability: "Open for coffee chats & code review",
        isAvailableSoon: true,
        bio: "Building high-throughput financial rails. I offer technical mock interviews, distributed architecture reviews, and career-switch guidance.",
        tags: ["System Design", "Go", "React", "Distributed Systems"],
        programmes: ["computer-science", "engineering"],
        expertise: ["tech-ai", "engineering", "business-startups"],
        location: "accra"
      },
      {
        id: "nana-ama-serwah",
        name: "Nana Ama Serwah",
        initials: "NS",
        avatarTheme: "three",
        role: "Legal Counsel & Tech Policy Advocate",
        meta: "BA Law & Social Sciences · Class of 2017",
        experience: "8 yrs exp",
        rating: "4.94",
        reviews: 21,
        availability: "Next month · 4 slots",
        isAvailableSoon: false,
        bio: "Advising high-growth ventures on regulatory compliance and intellectual property. Happy to guide emerging founders and future lawyers.",
        tags: ["Tech Law", "IP Protection", "Venture Capital", "Policy"],
        programmes: ["law", "business"],
        expertise: ["law-policy", "business-startups"],
        location: "london"
      },
      {
        id: "kofi-boateng-mentor",
        name: "Kofi Boateng",
        initials: "KB",
        avatarTheme: "four",
        role: "ML Researcher · Google Research",
        meta: "BSc Computer Science · Class of 2020",
        experience: "5 yrs exp",
        rating: "4.96",
        reviews: 19,
        availability: "2 slots available this week",
        isAvailableSoon: true,
        bio: "Specialized in NLP and African low-resource language modeling. Mentoring students on research publishing and machine learning foundations.",
        tags: ["AI / ML", "NLP", "PyTorch", "Research"],
        programmes: ["computer-science", "engineering"],
        expertise: ["tech-ai", "engineering"],
        location: "kumasi"
      },
      {
        id: "rohan-mehta",
        name: "Rohan Mehta",
        initials: "RM",
        avatarTheme: "five",
        role: "Senior Investment Analyst · McKinsey & Co.",
        meta: "BSc Business Administration · Class of 2019",
        experience: "9 yrs exp",
        rating: "4.91",
        reviews: 26,
        availability: "Friday, 2:00 PM GMT",
        isAvailableSoon: true,
        bio: "Focused on emerging market financial systems and venture advisory. Happy to conduct case interview practice and corporate strategy reviews.",
        tags: ["Strategy", "Consulting", "Case Prep", "FinTech"],
        programmes: ["computer-science", "business"],
        expertise: ["finance", "business-startups", "tech-ai"],
        location: "london"
      },
      {
        id: "amara-okafor-mentor",
        name: "Amara Okafor",
        initials: "AO",
        avatarTheme: "six",
        role: "Staff Product Lead · Spotify",
        meta: "BSc Computer Science · Class of 2017",
        experience: "8 yrs exp",
        rating: "4.97",
        reviews: 38,
        availability: "Open for portfolio & resume review",
        isAvailableSoon: true,
        bio: "Advising on career growth frameworks, organizational influence, and transitions from software engineering into product roles.",
        tags: ["Product Roadmap", "Career Switch", "Growth", "Leadership"],
        programmes: ["computer-science", "business"],
        expertise: ["tech-ai", "business-startups", "media-creative"],
        location: "london"
      }
    ],

    // 3. Dashboard Overview Sample Data
    dashboardOverview: {
      connectionsCount: 128,
      connectionsGrowth: "+12 this month",
      profileViewsCount: 48,
      profileViewsGrowth: "+24% this week",
      activeMentorshipsCount: 2,
      activeMentorshipsLabel: "Next: Tomorrow",
      newOpportunitiesCount: 15,
      bookmarkedOpportunitiesCount: 3,
      profileCompletionPercentage: 75,
      upcomingSession: {
        time: "Tomorrow, 4:30 PM",
        type: "Video Call",
        mentorName: "Dr. Marcus Vance",
        mentorRole: "Principal Architect at AWS"
      }
    },

    // 4. Messages — Conversation history for the Messages page
    conversations: [
      {
        id: "kwame",
        name: "Kwame Mensah",
        initials: "KM",
        avatarStyle: "navy",
        role: "Senior Full-Stack Engineer",
        organization: "Paystack",
        alumni: "KNUST Computer Science, 2019",
        contactType: "mentor",
        isMentor: true,
        verified: true,
        online: true,
        location: "Accra",
        unread: 0,
        archived: false,
        lastTime: "10:42 AM",
        preview: "Sounds like a solid plan, Alex. Let's schedule a time.",
        suggestedReplies: [
          "Thursday at 4:30 PM works perfectly!",
          "Could we do Friday morning instead?",
          "Thanks, I'll send a calendar invite."
        ],
        messages: [
          {
            sender: "Kwame Mensah",
            time: "10:30 AM",
            dateTime: "2026-11-19T10:30:00",
            text: "That's very relevant work, Alex. What part of the project are you focusing on right now?",
            outgoing: false
          },
          {
            sender: "Alex Morgan",
            time: "10:35 AM",
            dateTime: "2026-11-19T10:35:00",
            text: "I'm building a small service to help student groups coordinate their events. I'm comparing a few approaches to keeping the data in sync.",
            outgoing: true,
            status: "Read · 10:38 AM",
            attachment: {
              name: "project-outline.pdf",
              size: "1.2 MB",
              type: "Sample document"
            }
          },
          {
            sender: "Kwame Mensah",
            time: "10:42 AM",
            dateTime: "2026-11-19T10:42:00",
            text: "Sounds like a solid plan, Alex. Start with the simplest workflow, then test it with a couple of students before adding complexity."
          }
        ]
      },
      {
        id: "akosua",
        name: "Akosua Agyeman",
        initials: "AA",
        avatarStyle: "coral",
        role: "Product Manager",
        organization: "Flutterwave",
        alumni: "University of Ghana, 2020",
        contactType: "alumni",
        isMentor: false,
        verified: true,
        online: true,
        location: "Accra",
        unread: 1,
        archived: false,
        lastTime: "9:48 AM",
        preview: "I can send over the event brief this afternoon.",
        suggestedReplies: [
          "That would be helpful, thank you!",
          "Great, I'll take a look this afternoon.",
          "Would tomorrow morning work?"
        ],
        messages: [
          {
            sender: "Akosua Agyeman",
            time: "9:48 AM",
            dateTime: "2026-11-19T09:48:00",
            text: "I can send over the event brief this afternoon. Let me know if there's a particular section you'd like me to include."
          },
          {
            sender: "Alex Morgan",
            time: "9:35 AM",
            dateTime: "2026-11-19T09:35:00",
            text: "Thanks for offering to share the product event brief.",
            outgoing: true,
            status: "Delivered"
          }
        ]
      },
      {
        id: "nana",
        name: "Nana Ama Serwah",
        initials: "NS",
        avatarStyle: "blue",
        role: "Corporate Counsel",
        organization: "Nyarko & Co.",
        alumni: "University of Ghana Law, 2017",
        contactType: "mentor",
        isMentor: true,
        verified: true,
        online: false,
        location: "Kumasi",
        unread: 2,
        archived: false,
        lastTime: "Yesterday",
        preview: "The internship applications usually open in January...",
        suggestedReplies: [
          "Thank you for the timeline!",
          "Could you share what to prepare?",
          "I'll make a note to check in then."
        ],
        messages: [
          {
            sender: "Nana Ama Serwah",
            time: "Yesterday · 4:10 PM",
            dateTime: "2026-11-18T16:10:00",
            text: "The internship applications usually open in January. Keep an eye on the careers page and have your CV ready."
          },
          {
            sender: "Alex Morgan",
            time: "Yesterday · 3:52 PM",
            dateTime: "2026-11-18T15:52:00",
            text: "Do you have any advice on when to start preparing an application?",
            outgoing: true,
            status: "Read"
          }
        ]
      },

      {
        id: "kofi",
        name: "Kofi Boateng",
        initials: "KB",
        avatarStyle: "navy",
        role: "Machine Learning Researcher",
        organization: "MEST Africa",
        alumni: "KNUST Computer Science, 2021",
        contactType: "mentor",
        isMentor: true,
        verified: true,
        online: true,
        location: "Accra",
        unread: 0,
        archived: false,
        lastTime: "Yesterday",
        preview: "Here's the reading list I mentioned.",
        suggestedReplies: [
          "Thanks, I'll start with the first paper.",
          "This is a great starting point.",
          "Could we discuss this next week?"
        ],
        messages: [
          {
            sender: "Kofi Boateng",
            time: "Yesterday · 2:16 PM",
            dateTime: "2026-11-18T14:16:00",
            text: "Here's the reading list I mentioned. Start with the first paper and don't worry about understanding every detail on the first pass."
          },
          {
            sender: "Alex Morgan",
            time: "Yesterday · 2:02 PM",
            dateTime: "2026-11-18T14:02:00",
            text: "I appreciate the recommendation. I'll read through it this week.",
            outgoing: true,
            status: "Read"
          }
        ]
      },
      {
        id: "dela",
        name: "Dela Mensimah",
        initials: "DM",
        avatarStyle: "coral",
        role: "UX Research Lead",
        organization: "Hubtel",
        alumni: "University of Ghana, 2018",
        contactType: "mentor",
        isMentor: true,
        verified: true,
        online: false,
        location: "Accra",
        unread: 0,
        archived: false,
        lastTime: "Tue",
        preview: "A good interview starts with listening.",
        suggestedReplies: [
          "I'll keep that in mind, thank you.",
          "What questions do you usually start with?",
          "That makes sense."
        ],
        messages: [
          {
            sender: "Dela Mensimah",
            time: "Tuesday · 11:24 AM",
            dateTime: "2026-11-17T11:24:00",
            text: "A good interview starts with listening. Keep your questions open-ended and give people room to describe their experience."
          }
        ]
      },
      {
        id: "yaw",
        name: "Yaw Boadu",
        initials: "YB",
        avatarStyle: "blue",
        role: "Final Year Computer Science",
        organization: "KNUST",
        alumni: "Student connection",
        contactType: "student",
        isMentor: false,
        verified: false,
        online: true,
        location: "Kumasi",
        unread: 0,
        archived: false,
        lastTime: "Mon",
        preview: "Are you joining the alumni tech meetup?",
        suggestedReplies: [
          "Yes, I plan to be there.",
          "I'm not sure yet, when is it?",
          "Thanks for the reminder!"
        ],
        messages: [
          {
            sender: "Yaw Boadu",
            time: "Monday · 5:06 PM",
            dateTime: "2026-11-16T17:06:00",
            text: "Are you joining the alumni tech meetup next month?"
          }
        ]
      },
      {
        id: "abigail",
        name: "Abigail Osei",
        initials: "AO",
        avatarStyle: "coral",
        role: "Graduate Software Developer",
        organization: "Ecobank",
        alumni: "University of Ghana, 2023",
        contactType: "alumni",
        isMentor: false,
        verified: true,
        online: false,
        location: "Accra",
        unread: 0,
        archived: false,
        lastTime: "Sun",
        preview: "I found the portfolio checklist useful.",
        suggestedReplies: [
          "Glad it helped!",
          "Which section did you find most useful?",
          "I'll share another resource soon."
        ],
        messages: [
          {
            sender: "Abigail Osei",
            time: "Sunday · 8:42 AM",
            dateTime: "2026-11-15T08:42:00",
            text: "I found the portfolio checklist useful. Thanks for sharing it with the group."
          }
        ]
      },
      {
        id: "samira",
        name: "Samira Tetteh",
        initials: "ST",
        avatarStyle: "navy",
        role: "Data Analyst",
        organization: "Ghana Commercial Bank",
        alumni: "Ashesi University, 2022",
        contactType: "alumni",
        isMentor: false,
        verified: true,
        online: false,
        location: "Accra",
        unread: 0,
        archived: false,
        lastTime: "Nov 12",
        preview: "Happy to compare notes on the project.",
        suggestedReplies: [
          "That would be great, thank you.",
          "I'll send a few times that work.",
          "Let's do that next week."
        ],
        messages: [
          {
            sender: "Samira Tetteh",
            time: "Nov 12 · 3:18 PM",
            dateTime: "2026-11-12T15:18:00",
            text: "Happy to compare notes on the project when you have time."
          }
        ]
      },
      {
        id: "sofia",
        name: "Dr. Sofia Reyes",
        initials: "SR",
        avatarStyle: "blue",
        role: "Research Fellow",
        organization: "African Leadership Centre",
        alumni: "University of Ghana, 2016",
        contactType: "mentor",
        isMentor: true,
        verified: true,
        online: false,
        location: "Nairobi",
        unread: 0,
        archived: true,
        lastTime: "Oct 28",
        preview: "Thank you for the thoughtful discussion.",
        suggestedReplies: ["Thank you as well."],
        messages: [
          {
            sender: "Alex Morgan",
            time: "Oct 28 · 1:15 PM",
            dateTime: "2026-10-28T13:15:00",
            text: "Thank you for the thoughtful discussion.",
            outgoing: true,
            status: "Read"
          }
        ]
      },
      {
        id: "theo",
        name: "Theo Mensah",
        initials: "TM",
        avatarStyle: "coral",
        role: "Community Coordinator",
        organization: "AlumniLink sample group",
        alumni: "KNUST, 2020",
        contactType: "alumni",
        isMentor: false,
        verified: false,
        online: false,
        location: "Takoradi",
        unread: 0,
        archived: true,
        lastTime: "Oct 20",
        preview: "I have added the event details to the group.",
        suggestedReplies: ["Thanks for the update."],
        messages: [
          {
            sender: "Theo Mensah",
            time: "Oct 20 · 9:20 AM",
            dateTime: "2026-10-20T09:20:00",
            text: "I have added the event details to the group."
          }
        ]
      }
    ],

    // 5. Notifications — Notification center items
    notifications: [
      {
        id: "notif-1",
        category: "connections",
        unread: true,
        time: "10 minutes ago",
        title: "New Connection Request",
        body: "Akosua Agyeman sent you a connection request. Connect and grow your professional network."
      },
      {
        id: "notif-2",
        category: "messages",
        unread: true,
        time: "35 minutes ago",
        title: "New Message",
        body: "Kwame Mensah sent you a message. You have a new conversation waiting."
      },
      {
        id: "notif-3",
        category: "mentorship",
        unread: true,
        time: "1 hour ago",
        title: "Mentorship Session Confirmed",
        body: "Your mentorship session with Daniel Owusu has been confirmed."
      },
      {
        id: "notif-4",
        category: "opportunities",
        unread: true,
        time: "2 hours ago",
        title: "New Opportunity for You",
        body: "A new opportunity in Software Engineering may match your interests."
      },
      {
        id: "notif-5",
        category: "connections",
        unread: true,
        time: "Yesterday",
        title: "Profile Activity",
        body: "Michael Asare viewed your professional profile."
      },
      {
        id: "notif-6",
        category: "mentorship",
        unread: false,
        time: "2 days ago",
        title: "Research Update",
        body: "Kofi Boateng shared a new research update with the alumni community."
      },
      {
        id: "notif-7",
        category: "connections",
        unread: false,
        time: "3 days ago",
        title: "Alumni Community Event",
        body: "A new alumni networking event has been announced."
      },
      {
        id: "notif-8",
        category: "opportunities",
        unread: false,
        time: "4 days ago",
        title: "Opportunity Endorsement",
        body: "Your profile received a new professional endorsement."
      }
    ],

    // 6. Opportunities — Job and internship listings
    sampleOpportunities: [
      {
        id: "role-1",
        title: "Frontend Engineer",
        company: "Zeepay Global Ghana",
        initials: "ZP",
        salary: 2200,
        salaryLabel: "$2,200",
        location: "Cantonments, Accra · Hybrid",
        schedule: "full-time",
        scheduleLabel: "Full-time",
        sector: "technology",
        arrangement: "hybrid",
        experience: "1–2 yrs exp",
        postedDays: 2,
        applicants: 42,
        deadlineDays: 9,
        endorsed: true,
        referral: "Alumni referral: Akosua Agyeman ’18",
        description: "Build accessible web features for a growing payments platform. The illustrative role focuses on frontend architecture, design systems and collaboration with product teams.",
        tags: ["Full-time", "Hybrid", "1–2 yrs exp"]
      },
      {
        id: "role-2",
        title: "Junior Machine Learning Engineer",
        company: "Google Research",
        initials: "GR",
        salary: 3800,
        salaryLabel: "$3,800",
        location: "Airport City, Accra · On-site",
        schedule: "graduate",
        scheduleLabel: "Graduate trainee",
        sector: "technology",
        arrangement: "onsite",
        experience: "Entry level",
        postedDays: 1,
        applicants: 19,
        deadlineDays: 18,
        endorsed: true,
        referral: "Alumni referral: Kofi Boateng ’20",
        description: "Support applied machine-learning research with data preparation, evaluation and reproducible experiments. The example is not a current Google vacancy.",
        tags: ["Graduate trainee", "On-site", "Entry level"]
      },
      {
        id: "role-3",
        title: "Cloud & DevOps Associate",
        company: "Paystack Finance",
        initials: "PS",
        salary: 2500,
        salaryLabel: "$2,500",
        location: "Accra / Lagos · Remote",
        schedule: "full-time",
        scheduleLabel: "Full-time",
        sector: "technology",
        arrangement: "remote",
        experience: "1–3 yrs exp",
        postedDays: 3,
        applicants: 24,
        deadlineDays: 16,
        endorsed: true,
        referral: "Alumni referral: Kwame Mensah ’19",
        description: "Help maintain cloud infrastructure and delivery pipelines for financial products. This sample role is remote-friendly and does not represent an active opening.",
        tags: ["Full-time", "Remote", "1–3 yrs exp"]
      },
      {
        id: "role-4",
        title: "Data Analyst",
        company: "Stanbic Bank Ghana",
        initials: "SB",
        salary: 3600,
        salaryLabel: "$3,600",
        location: "Stanbic Heights, Accra · Hybrid",
        schedule: "full-time",
        scheduleLabel: "Full-time",
        sector: "finance",
        arrangement: "hybrid",
        experience: "Entry level",
        postedDays: 3,
        applicants: 94,
        deadlineDays: 12,
        endorsed: true,
        referral: "Alumni hiring network · Finance",
        description: "Turn business questions into clear analysis and accessible reporting. The sample listing highlights data skills and cross-team communication.",
        tags: ["Full-time", "Hybrid", "Entry level"]
      },
      {
        id: "role-5",
        title: "UI/UX Product Designer",
        company: "mPharma Health",
        initials: "MP",
        salary: 2200,
        salaryLabel: "$2,200",
        location: "Accra · Hybrid",
        schedule: "full-time",
        scheduleLabel: "Full-time",
        sector: "technology",
        arrangement: "hybrid",
        experience: "2–4 yrs exp",
        postedDays: 4,
        applicants: 31,
        deadlineDays: 3,
        endorsed: true,
        referral: "Alumni referral: Ama Owusu ’17",
        description: "Improve digital health experiences through research, prototyping and close collaboration with engineering and clinical teams. Sample deadline only.",
        tags: ["Full-time", "Hybrid", "2–4 yrs exp"]
      },
      {
        id: "role-6",
        title: "Quantitative Research Intern",
        company: "Databank Group",
        initials: "DB",
        salary: 1800,
        salaryLabel: "$1,800",
        location: "Ridge, Accra · On-site",
        schedule: "internship",
        scheduleLabel: "Internship",
        sector: "finance",
        arrangement: "onsite",
        experience: "Student",
        postedDays: 5,
        applicants: 38,
        deadlineDays: 21,
        endorsed: true,
        referral: "Alumni referral: Rohan Mehta ’16",
        description: "Contribute to market research and quantitative analysis as part of a supervised internship. This example does not accept applications.",
        tags: ["Internship", "On-site", "Undergraduate"]
      },

      {
        id: "role-7",
        title: "Cloud Security Engineer",
        company: "Microsoft Africa Development Center",
        initials: "MS",
        salary: 4200,
        salaryLabel: "$4,200",
        location: "Nairobi / West Africa · Remote",
        schedule: "full-time",
        scheduleLabel: "Full-time",
        sector: "technology",
        arrangement: "remote",
        experience: "1–3 yrs exp",
        postedDays: 1,
        applicants: 16,
        deadlineDays: 27,
        endorsed: true,
        referral: "Alumni referral: Emmanuel Osei ’18",
        description: "Help strengthen cloud security controls and incident response practices across distributed services. This role is illustrative and not live.",
        tags: ["Full-time", "Remote", "1–3 yrs exp"]
      },
      {
        id: "role-8",
        title: "Graduate Engineering Associate",
        company: "KNUST Alumni Hiring Network",
        initials: "KN",
        salary: 3200,
        salaryLabel: "$3,200",
        location: "Kumasi · On-site",
        schedule: "graduate",
        scheduleLabel: "Graduate trainee",
        sector: "civil",
        arrangement: "onsite",
        experience: "Graduate",
        postedDays: 6,
        applicants: 27,
        deadlineDays: 14,
        endorsed: true,
        referral: "Alumni-endorsed sample listing",
        description: "A sample early-career placement supporting infrastructure and engineering delivery with experienced alumni.",
        tags: ["Graduate trainee", "On-site", "Graduate"]
      },
      {
        id: "role-9",
        title: "Software Engineer Intern",
        company: "Figma",
        initials: "FG",
        salary: 1900,
        salaryLabel: "$1,900",
        location: "Remote · Africa",
        schedule: "internship",
        scheduleLabel: "Internship",
        sector: "technology",
        arrangement: "remote",
        experience: "Student",
        postedDays: 2,
        applicants: 56,
        deadlineDays: 4,
        endorsed: false,
        referral: "Shared by the AlumniLink sample board",
        description: "Practice building and testing product features with a distributed engineering team. This sample role is not associated with a real hiring process.",
        tags: ["Internship", "Remote", "Student"]
      },
      {
        id: "role-10",
        title: "Health Data Research Fellow",
        company: "KNUST Health Research Centre",
        initials: "HR",
        salary: 2500,
        salaryLabel: "$2,500",
        location: "Kumasi · Hybrid",
        schedule: "scholarship",
        scheduleLabel: "Scholarship / research",
        sector: "biotech",
        arrangement: "hybrid",
        experience: "Research",
        postedDays: 7,
        applicants: 12,
        deadlineDays: 31,
        endorsed: false,
        referral: "Shared by the AlumniLink sample board",
        description: "Support a sample health-data research project with analysis, documentation and collaboration with researchers.",
        tags: ["Research", "Hybrid", "Graduate"]
      },
      {
        id: "role-11",
        title: "FinTech Project Consultant",
        company: "Accra Innovation Partners",
        initials: "AI",
        salary: 5200,
        salaryLabel: "$5,200",
        location: "Accra · Remote",
        schedule: "project",
        scheduleLabel: "Project / contract",
        sector: "finance",
        arrangement: "remote",
        experience: "3+ yrs exp",
        postedDays: 2,
        applicants: 8,
        deadlineDays: 8,
        endorsed: true,
        referral: "Alumni referral: Nana Ama Serwah ’17",
        description: "Advise a sample early-stage team on payments operations and financial technology delivery. Compensation and scope are illustrative.",
        tags: ["Contract", "Remote", "3+ yrs exp"]
      },
      {
        id: "role-12",
        title: "Data Engineer",
        company: "Google Ghana",
        initials: "GG",
        salary: 4500,
        salaryLabel: "$4,500",
        location: "Accra · Hybrid",
        schedule: "full-time",
        scheduleLabel: "Full-time",
        sector: "technology",
        arrangement: "hybrid",
        experience: "2–4 yrs exp",
        postedDays: 8,
        applicants: 62,
        deadlineDays: 19,
        endorsed: true,
        referral: "Alumni referral: Kofi Boateng ’20",
        description: "Develop reliable data workflows for product and research teams. This example is illustrative and does not represent a Google opening.",
        tags: ["Full-time", "Hybrid", "2–4 yrs exp"]
      }
    ],

    // 7. Settings — User account, privacy, security, notification, and appearance preferences
    settings: {
      account: {
        email: "alex.morgan@st.knust.edu.gh",
        handle: "@alexmorgan",
        status: "Undergraduate Student",
        level: "L400",
        indexNumber: "20849102",
        memberSince: "September 14, 2021",
        academicStanding: "Good standing (verified)"
      },
      personal: {
        fullName: "Alex Morgan",
        institution: "Kwame Nkrumah University of Science and Technology",
        department: "Computer Science",
        classYear: 2025
      },
      privacy: {
        directoryVisibility: true,
        mentorshipRequests: true,
        activityFeed: true,
        publicEmail: false
      },
      security: {
        twoFactorAuth: false
      },
      notifications: {
        messages: true,
        connections: true,
        mentorship: true,
        opportunities: true
      },
      appearance: {
        displayDensity: "comfortable",
        displayContrast: "normal"
      }
    }
  };
})();
