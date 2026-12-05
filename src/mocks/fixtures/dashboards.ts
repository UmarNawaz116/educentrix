export const dashboardFixtureMeta = {
  mode: "Fictional demo data",
  term: "Autumn 2026",
  dateLabel: "Wednesday, 2 December 2026",
} as const

export const studentDashboardFixture = {
  learner: { firstName: "Amina", programme: "BS Computer Science · Semester 7" },
  nextClass: {
    time: "10:00",
    endTime: "11:20",
    course: "CS 431 · Human–Computer Interaction",
    location: "Computing Block · Lab 3",
  },
  metrics: [
    { value: "4", label: "Enrolled courses", detail: "12 credit hours" },
    { value: "82%", label: "Term progress", detail: "Target: 80%" },
    { value: "3", label: "Open deadlines", detail: "1 due tomorrow" },
    { value: "6 days", label: "Study streak", detail: "Best this term: 11" },
  ],
  courses: [
    { id: "course-cs491", code: "CS 491", name: "Final Year Project I", faculty: "Dr. Hammad Iqbal", progress: 78, next: "Prototype review · 4 Dec" },
    { id: "course-cs431", code: "CS 431", name: "Human–Computer Interaction", faculty: "Dr. Sana Farooq", progress: 84, next: "Usability report · 7 Dec" },
    { id: "course-cs423", code: "CS 423", name: "Cloud Application Development", faculty: "Prof. Adeel Khan", progress: 69, next: "Lab practical · 9 Dec" },
    { id: "course-mgt302", code: "MGT 302", name: "Technology Entrepreneurship", faculty: "Ms. Rida Ahmed", progress: 73, next: "Pitch outline · 12 Dec" },
  ],
  deadlines: [
    { date: "03", month: "DEC", title: "Research synthesis", course: "CS 431", due: "Tomorrow · 5:00 PM PKT", status: "In progress" },
    { date: "04", month: "DEC", title: "Prototype review pack", course: "CS 491", due: "Friday · 11:59 PM PKT", status: "Not submitted" },
    { date: "09", month: "DEC", title: "Container deployment lab", course: "CS 423", due: "Wednesday · 3:00 PM PKT", status: "Draft saved" },
  ],
  timetable: [
    { time: "10:00", title: "Human–Computer Interaction", kind: "Lab", location: "Lab 3" },
    { time: "12:30", title: "Technology Entrepreneurship", kind: "Lecture", location: "C-204" },
    { time: "15:00", title: "FYP supervision", kind: "Meeting", location: "Innovation Studio" },
  ],
  progress: [
    { label: "Coursework completed", value: 76 },
    { label: "Attendance recorded", value: 91 },
    { label: "Term goal", value: 82 },
  ],
  habits: [
    { label: "Focused study", value: "7h 40m", detail: "4 of 5 sessions" },
    { label: "Daily review", value: "6 days", detail: "Completed today" },
    { label: "Weekly planning", value: "Done", detail: "Next review Sunday" },
  ],
  achievements: [
    { title: "Consistent learner", detail: "Completed a five-day study streak", earned: "30 Nov" },
    { title: "Early submitter", detail: "Submitted two tasks at least 24h early", earned: "24 Nov" },
  ],
} as const

export const facultyDashboardFixture = {
  faculty: { firstName: "Hammad", department: "Department of Computer Science" },
  metrics: [
    { value: "3", label: "Assigned courses", detail: "5 active sections" },
    { value: "142", label: "Enrolled students", detail: "Across assigned sections" },
    { value: "38", label: "Awaiting grading", detail: "12 due within 48 hours" },
    { value: "4", label: "Assessments ahead", detail: "Next 14 days" },
  ],
  courses: [
    { code: "CS 491", name: "Final Year Project I", sections: "A · B", students: 48, next: "Prototype review · 4 Dec" },
    { code: "CS 431", name: "Human–Computer Interaction", sections: "A · C", students: 67, next: "Usability report · 7 Dec" },
    { code: "CS 315", name: "Software Quality Engineering", sections: "B", students: 27, next: "Test plan · 10 Dec" },
  ],
  gradingQueue: [
    { title: "Research synthesis", course: "CS 431 · Section A", count: 18, due: "Feedback due 5 Dec" },
    { title: "Prototype review pack", course: "CS 491 · Section B", count: 12, due: "Feedback due 7 Dec" },
    { title: "Regression test plan", course: "CS 315 · Section B", count: 8, due: "Feedback due 11 Dec" },
  ],
  assessments: [
    { date: "04 Dec", title: "FYP prototype review", course: "CS 491 · A & B", type: "Review" },
    { date: "07 Dec", title: "Usability report", course: "CS 431 · A", type: "Submission" },
    { date: "10 Dec", title: "Test plan viva", course: "CS 315 · B", type: "Viva" },
    { date: "14 Dec", title: "Interaction critique", course: "CS 431 · C", type: "Studio" },
  ],
  riskSummary: {
    suppliedBy: "Academic Insights API",
    generatedAt: "1 Dec 2026 · 6:00 AM PKT",
    scope: "Assigned sections only · 142 students",
    groups: [
      { label: "Review suggested", count: 9, detail: "Recent participation or submission signals need faculty review." },
      { label: "Limited recent data", count: 6, detail: "The service did not receive enough current evidence." },
      { label: "No review flag", count: 127, detail: "No review flag was returned in this weekly snapshot." },
    ],
  },
} as const

export const adminDashboardFixture = {
  administrator: { firstName: "Sana", institution: "Northstar University" },
  metrics: [
    { value: "4,286", label: "Active students", detail: "+96 since Spring 2026" },
    { value: "312", label: "Faculty members", detail: "18 joined this term" },
    { value: "186", label: "Active courses", detail: "170 outlines published" },
    { value: "27", label: "Departments & sections", detail: "3 records need review" },
  ],
  management: [
    { label: "Student onboarding", value: "94%", detail: "183 of 194 new students completed", progress: 94 },
    { label: "Course outline publishing", value: "91%", detail: "170 of 186 active courses", progress: 91 },
    { label: "Timetable readiness", value: "97%", detail: "8 room conflicts remain", progress: 97 },
  ],
  notices: [
    { title: "Final examination timetable", audience: "All students and faculty", state: "Scheduled", when: "Publishes 4 Dec · 9:00 AM" },
    { title: "Library winter hours", audience: "Campus community", state: "Published", when: "Updated 1 Dec · 2:15 PM" },
    { title: "Research showcase registrations", audience: "Final-year students", state: "Draft", when: "Edited today · 10:40 AM" },
  ],
  activity: [
    { title: "Spring 2027 term dates approved", detail: "Academic Office · Today, 9:18 AM" },
    { title: "12 faculty invitations sent", detail: "People Operations · Yesterday, 3:42 PM" },
    { title: "Computing Block timetable republished", detail: "Scheduling Office · 30 Nov, 4:05 PM" },
  ],
} as const
