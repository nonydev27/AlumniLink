function freezeDeep(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freezeDeep);
    Object.freeze(value);
  }

  return value;
}

function minutesAgo(minutes) {
  return new Date(Date.now() - minutes * 60 * 1000).toISOString();
}

function previousDayAt(hour, minute) {
  const date = new Date();
  date.setDate(date.getDate() - 1);
  date.setHours(hour, minute, 0, 0);
  return date.toISOString();
}

function daysAgo(days) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toISOString();
}

export const previewNotifications = freezeDeep([
  {
    id: '1',
    category: 'connections',
    unread: true,
    createdAt: minutesAgo(12),
    displayTime: '12m ago',
    content: {
      headline: [
        { text: 'Kwame Mensah', emphasis: true },
        { text: "KNUST CS '19", appearance: 'badge' },
        { text: 'sent you a connection request' },
      ],
      body: [
        { text: '“Hi Alex, noticed your final year capstone on distributed consensus systems! Would love to link up.”' },
      ],
    },
    actor: {
      name: 'Kwame Mensah',
      badge: "KNUST CS '19",
      subtitle: 'Senior Full-Stack at Paystack',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
      kind: 'student',
    },
    visual: {},
    actions: [
      { type: 'accept', label: 'Accept' },
      { type: 'decline', label: 'Decline' },
    ],
  },
  {
    id: '2',
    category: 'mentorship',
    unread: true,
    createdAt: minutesAgo(60),
    displayTime: '1h ago',
    content: {
      headline: [{ text: 'Mentorship Session Confirmed', emphasis: true }],
      body: [
        { text: 'Nana Ama Serwah', emphasis: true },
        { text: ' accepted your 1:1 request for ' },
        { text: 'Thursday, Nov 21 at 4:30 PM GMT', emphasis: true },
        { text: ' (Virtual Room).' },
      ],
    },
    actor: {
      name: 'Nana Ama Serwah',
      subtitle: 'Legal Counsel & Tech Policy',
      avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=150&q=80',
      kind: 'mentor',
    },
    visual: {},
    actions: [
      { type: 'calendar', label: 'Add to Calendar' },
      { type: 'view_details', label: 'View Details' },
    ],
  },
  {
    id: '3',
    category: 'messages',
    unread: true,
    createdAt: minutesAgo(180),
    displayTime: '3h ago',
    content: {
      headline: [
        { text: 'Kofi Boateng', emphasis: true },
        { text: 'sent you a direct message' },
      ],
      body: [
        { text: '“I just uploaded the annotated African NLP preprint we talked about during the seminar...”' },
      ],
    },
    actor: {
      name: 'Kofi Boateng',
      subtitle: 'ML Researcher at Google Research Ghana',
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
      kind: 'mentor',
    },
    visual: {},
    actions: [{ type: 'reply', label: 'Reply' }],
  },
  {
    id: '4',
    category: 'opportunities',
    unread: true,
    createdAt: minutesAgo(300),
    displayTime: '5h ago',
    content: {
      headline: [{ text: 'New Endorsed Opportunity', emphasis: true }],
      body: [
        { text: 'Paystack Finance opened applications for ' },
        { text: '“Cloud & DevOps Associate (Junior)”', emphasis: true },
        { text: ", endorsed by Kwame Mensah ('19)." },
      ],
    },
    visual: {
      iconType: 'briefcase',
      priority: true,
      urgentText: 'Closes in 4 days',
    },
    actions: [{ type: 'view_position', label: 'View Position' }],
  },
  {
    id: '5',
    category: 'profile',
    unread: false,
    createdAt: minutesAgo(420),
    displayTime: '7h ago',
    content: {
      headline: [{ text: 'Profile Discovery', emphasis: true }],
      body: [
        { text: 'Your profile was viewed by a Senior Technical Recruiter at Flutterwave and 3 other alumni in Accra this week.' },
      ],
    },
    visual: { iconType: 'eye' },
    actor: { subtitle: 'KNUST CS Network' },
    actions: [{ type: 'see_analytics', label: 'See Analytics' }],
  },
  {
    id: '6',
    category: 'mentorship',
    unread: false,
    createdAt: previousDayAt(15, 15),
    displayTime: 'Yesterday at 3:15 PM',
    content: {
      headline: [
        { text: 'Akosua Agyeman', emphasis: true },
        { text: 'submitted session follow-up notes' },
      ],
      body: [
        { text: '“Portfolio feedback and product framework resources uploaded for your APM application.”' },
      ],
    },
    actor: {
      name: 'Akosua Agyeman',
      subtitle: 'Fintech Product Lead',
      avatarUrl: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=150&q=80',
      kind: 'mentor',
    },
    visual: {},
    actions: [{ type: 'read_notes', label: 'Read Notes' }],
  },
  {
    id: '7',
    category: 'connections',
    unread: false,
    createdAt: previousDayAt(11, 20),
    displayTime: 'Yesterday at 11:20 AM',
    content: {
      headline: [
        { text: 'Mark Dunham', emphasis: true },
        { text: 'accepted your connection request' },
      ],
      body: [
        { text: 'You are now connected with Mark Dunham (Senior Technical Program Manager).' },
      ],
    },
    actor: {
      name: 'Mark Dunham',
      subtitle: '16 mutual alumni',
      avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80',
      kind: 'connection',
    },
    visual: {},
    actions: [{ type: 'send_message', label: 'Send Message' }],
  },
  {
    id: '8',
    category: 'opportunities',
    unread: false,
    createdAt: daysAgo(3),
    displayTime: '3 days ago',
    content: {
      headline: [{ text: 'KNUST Alumni Annual Tech Mixer 2024', emphasis: true }],
      body: [
        { text: 'Early bird registration is officially live for current finalists and recent graduates. Connect with 200+ industry leads.' },
      ],
    },
    visual: {
      iconType: 'calendar',
      tag: 'Kumasi & Accra',
    },
    actor: { subtitle: 'Organized by KNUST CoS Alumni Chapter' },
    actions: [{ type: 'register_now', label: 'Register Now' }],
  },
]);
