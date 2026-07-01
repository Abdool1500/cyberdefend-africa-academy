export type UserRole = "student" | "instructor" | "administrator";

export type Profile = {
  id: string;
  full_name: string;
  email: string | null;
  role: UserRole;
  avatar_url: string | null;
  professional_title: string | null;
  mfa_enabled: boolean;
  created_at: string;
  updated_at: string;
};

export type NotificationType = "info" | "success" | "warning" | "alert";

export type Notification = {
  id: string;
  user_id: string;
  title: string;
  message: string | null;
  type: NotificationType;
  read_at: string | null;
  created_at: string;
};

export type Course = {
  id: string;
  slug: string;
  title: string;
  tagline: string | null;
  description: string | null;
  duration: string | null;
  level: string | null;
  certificate_name: string | null;
  created_at: string;
};

export type CourseOfferingStatus = "open" | "closed" | "in_progress" | "completed";

export type CourseOffering = {
  id: string;
  course_id: string;
  semester: string;
  credits: number;
  capacity: number | null;
  status: CourseOfferingStatus;
  starts_on: string | null;
  ends_on: string | null;
  created_at: string;
};

export type CourseInstructor = {
  course_id: string;
  instructor_id: string;
};

export type EnrollmentStatus = "registered" | "in_progress" | "completed" | "dropped";

export type Enrollment = {
  id: string;
  user_id: string;
  offering_id: string;
  status: EnrollmentStatus;
  progress: number;
  registered_at: string;
};

export type CalendarEventType = "class" | "exam" | "deadline" | "event";

export type CalendarEvent = {
  id: string;
  title: string;
  description: string | null;
  event_type: CalendarEventType;
  course_id: string | null;
  starts_at: string;
  ends_at: string | null;
  created_at: string;
};

export type ComplianceCategory = "policy" | "student_agreement" | "academic_regulation" | "cyber_ethics";

export type ComplianceDocument = {
  id: string;
  title: string;
  category: ComplianceCategory;
  file_url: string;
  version: string | null;
  published_at: string;
};

export type ExperienceEntry = {
  title: string;
  company: string;
  years: string;
};

export type ProfileDetails = {
  user_id: string;
  phone: string | null;
  address: string | null;
  emergency_contact_name: string | null;
  emergency_contact_phone: string | null;
  skills: string[];
  experience: ExperienceEntry[];
  passport_url: string | null;
  updated_at: string;
};

export type Certificate = {
  id: string;
  user_id: string;
  offering_id: string | null;
  title: string;
  certificate_url: string | null;
  verification_code: string;
  issued_at: string;
};

export type Advisor = {
  id: string;
  instructor_id: string;
  bio: string | null;
  office_hours: string | null;
  created_at: string;
};

export type AdvisorAssignment = {
  id: string;
  student_id: string;
  advisor_id: string;
  assigned_at: string;
};

export type AdvisorMeetingStatus = "pending" | "confirmed" | "declined" | "cancelled";

export type AdvisorMeeting = {
  id: string;
  student_id: string;
  advisor_id: string;
  proposed_at: string;
  note: string | null;
  status: AdvisorMeetingStatus;
  created_at: string;
};

export type MeetingProvider = "zoom" | "google_meet";

export type ClassSession = {
  id: string;
  offering_id: string;
  title: string;
  meeting_provider: MeetingProvider | null;
  meeting_url: string | null;
  recording_url: string | null;
  scheduled_at: string;
  created_at: string;
};

export type AttendanceStatus = "present" | "absent" | "late";
export type AttendanceMethod = "qr" | "manual";

export type AttendanceRecord = {
  id: string;
  session_id: string;
  user_id: string;
  status: AttendanceStatus;
  method: AttendanceMethod;
  marked_by: string | null;
  marked_at: string;
};

export type Webinar = {
  id: string;
  title: string;
  description: string | null;
  host: string | null;
  scheduled_at: string;
  registration_deadline: string | null;
  join_url: string | null;
  created_at: string;
};

export type WebinarRegistration = {
  id: string;
  webinar_id: string;
  user_id: string;
  registered_at: string;
};

export type Achievement = {
  id: string;
  title: string;
  description: string | null;
  icon: string | null;
  points: number;
};

export type UserAchievement = {
  id: string;
  user_id: string;
  achievement_id: string;
  earned_at: string;
};

export type Exam = {
  id: string;
  offering_id: string;
  title: string;
  duration_minutes: number;
  passing_score: number;
  created_at: string;
};

export type LabEnvironment = "kali" | "windows" | "ubuntu" | "cloud";

export type Lab = {
  id: string;
  offering_id: string;
  title: string;
  environment: LabEnvironment | null;
  instructions: string | null;
  vm_access_url: string | null;
  created_at: string;
};

export type LabSubmissionStatus = "not_started" | "submitted" | "graded";

export type LabSubmission = {
  id: string;
  lab_id: string;
  user_id: string;
  report_url: string | null;
  status: LabSubmissionStatus;
  grade: number | null;
  feedback: string | null;
  submitted_at: string | null;
};

/** Base table row — only ever readable via the service-role client (see `src/lib/supabase/service.ts`). */
export type ExamQuestion = {
  id: string;
  exam_id: string;
  question: string;
  options: string[];
  correct_option: number;
  points: number;
  created_at: string;
};

/** Row shape of the `exam_questions_for_students` view — no `correct_option`. */
export type ExamQuestionForStudent = {
  id: string;
  exam_id: string;
  question: string;
  options: string[];
  points: number;
};

export type ExamAttempt = {
  id: string;
  exam_id: string;
  user_id: string;
  answers: Record<string, number>;
  score: number | null;
  started_at: string;
  submitted_at: string | null;
};

export type ResourceType = "note" | "video" | "book" | "slide" | "download" | "template" | "tool";

export type Resource = {
  id: string;
  course_id: string | null;
  title: string;
  type: ResourceType;
  url: string;
  category: string | null;
  created_at: string;
};

/** Row shape of the `leaderboard` view. */
export type LeaderboardRow = {
  user_id: string;
  full_name: string;
  total_points: number;
};

export type LeaveRequestStatus = "pending" | "approved" | "rejected";

export type LeaveRequest = {
  id: string;
  user_id: string;
  reason: string;
  start_date: string;
  end_date: string;
  status: LeaveRequestStatus;
  documents_url: string | null;
  submitted_at: string;
  reviewed_by: string | null;
  reviewed_at: string | null;
};

export type SupportTicketStatus = "open" | "in_progress" | "resolved" | "closed";
export type SupportTicketPriority = "low" | "medium" | "high" | "urgent";

export type SupportTicket = {
  id: string;
  user_id: string;
  subject: string;
  description: string | null;
  category: string | null;
  priority: SupportTicketPriority;
  status: SupportTicketStatus;
  created_at: string;
  updated_at: string;
};

export type SupportMessage = {
  id: string;
  ticket_id: string;
  sender_id: string;
  message: string;
  created_at: string;
};

export type Evaluation = {
  id: string;
  user_id: string;
  offering_id: string;
  instructor_rating: number | null;
  course_rating: number | null;
  feedback: string | null;
  submitted_at: string;
};

export type ResearchArticle = {
  id: string;
  title: string;
  author: string | null;
  category: string | null;
  abstract: string | null;
  url: string | null;
  published_at: string | null;
  created_at: string;
};

export type ArticleBookmark = {
  id: string;
  user_id: string;
  article_id: string;
  created_at: string;
};

export type SecurityEventType = "login" | "logout" | "password_change" | "mfa_enabled" | "mfa_disabled" | "suspicious";

export type SecurityLog = {
  id: string;
  user_id: string;
  event_type: SecurityEventType;
  ip_address: string | null;
  user_agent: string | null;
  device: string | null;
  is_suspicious: boolean;
  created_at: string;
};

export type InvoiceStatus = "pending" | "paid" | "overdue" | "cancelled";

export type Invoice = {
  id: string;
  user_id: string;
  offering_id: string | null;
  amount: number;
  currency: string;
  description: string | null;
  status: InvoiceStatus;
  due_date: string | null;
  created_at: string;
};

export type PaymentProvider = "stripe" | "paystack" | "flutterwave";
export type PaymentStatus = "pending" | "succeeded" | "failed" | "refunded";

export type Payment = {
  id: string;
  invoice_id: string;
  provider: PaymentProvider;
  provider_reference: string | null;
  amount: number;
  status: PaymentStatus;
  paid_at: string | null;
  created_at: string;
};

export type AdmissionStatus = "pending" | "approved" | "rejected";

export type AdmissionApplication = {
  id: string;
  user_id: string;
  program: string;
  status: AdmissionStatus;
  submitted_at: string;
  reviewed_by: string | null;
  reviewed_at: string | null;
};

export type AuditLog = {
  id: string;
  actor_id: string | null;
  action: string;
  target_table: string | null;
  target_id: string | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
};

export type Announcement = {
  id: string;
  title: string;
  body: string | null;
  audience: "all" | "students" | "instructors";
  published_at: string;
  created_by: string | null;
};

export type EmailBroadcast = {
  id: string;
  subject: string;
  body: string | null;
  audience: "all" | "students" | "instructors";
  sent_at: string | null;
  sent_by: string | null;
  created_at: string;
};

export type SiteSetting = {
  key: string;
  value: unknown;
  updated_at: string;
};

/**
 * Hand-written until the project is connected to a real Supabase instance and
 * types are generated with `supabase gen types typescript`. Only tables an
 * actual query touches so far are modeled here (profiles from Phase 2;
 * notifications, courses, course_offerings, enrollments, calendar_events
 * from Phase 4) — the rest of the Phase 3 schema will be added incrementally
 * as later phases query them, then eventually replaced wholesale by the
 * generated schema once a real project exists.
 */
export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: Partial<Profile> & { id: string; full_name: string; role?: UserRole };
        Update: Partial<Omit<Profile, "id">>;
        Relationships: [];
      };
      notifications: {
        Row: Notification;
        Insert: Partial<Notification> & { user_id: string; title: string };
        Update: Partial<Omit<Notification, "id">>;
        Relationships: [];
      };
      courses: {
        Row: Course;
        Insert: Partial<Course> & { slug: string; title: string };
        Update: Partial<Omit<Course, "id">>;
        Relationships: [];
      };
      course_offerings: {
        Row: CourseOffering;
        Insert: Partial<CourseOffering> & { course_id: string; semester: string };
        Update: Partial<Omit<CourseOffering, "id">>;
        Relationships: [];
      };
      course_instructors: {
        Row: CourseInstructor;
        Insert: CourseInstructor;
        Update: Partial<CourseInstructor>;
        Relationships: [];
      };
      enrollments: {
        Row: Enrollment;
        Insert: Partial<Enrollment> & { user_id: string; offering_id: string };
        Update: Partial<Omit<Enrollment, "id">>;
        Relationships: [];
      };
      calendar_events: {
        Row: CalendarEvent;
        Insert: Partial<CalendarEvent> & { title: string; event_type: CalendarEventType; starts_at: string };
        Update: Partial<Omit<CalendarEvent, "id">>;
        Relationships: [];
      };
      compliance_documents: {
        Row: ComplianceDocument;
        Insert: Partial<ComplianceDocument> & { title: string; category: ComplianceCategory; file_url: string };
        Update: Partial<Omit<ComplianceDocument, "id">>;
        Relationships: [];
      };
      profile_details: {
        Row: ProfileDetails;
        Insert: Partial<ProfileDetails> & { user_id: string };
        Update: Partial<Omit<ProfileDetails, "user_id">>;
        Relationships: [];
      };
      certificates: {
        Row: Certificate;
        Insert: Partial<Certificate> & { user_id: string; title: string };
        Update: Partial<Omit<Certificate, "id">>;
        Relationships: [];
      };
      advisors: {
        Row: Advisor;
        Insert: Partial<Advisor> & { instructor_id: string };
        Update: Partial<Omit<Advisor, "id">>;
        Relationships: [];
      };
      advisor_assignments: {
        Row: AdvisorAssignment;
        Insert: Partial<AdvisorAssignment> & { student_id: string; advisor_id: string };
        Update: Partial<Omit<AdvisorAssignment, "id">>;
        Relationships: [];
      };
      advisor_meetings: {
        Row: AdvisorMeeting;
        Insert: Partial<AdvisorMeeting> & { student_id: string; advisor_id: string; proposed_at: string };
        Update: Partial<Omit<AdvisorMeeting, "id">>;
        Relationships: [];
      };
      class_sessions: {
        Row: ClassSession;
        Insert: Partial<ClassSession> & { offering_id: string; title: string; scheduled_at: string };
        Update: Partial<Omit<ClassSession, "id">>;
        Relationships: [];
      };
      attendance_records: {
        Row: AttendanceRecord;
        Insert: Partial<AttendanceRecord> & { session_id: string; user_id: string };
        Update: Partial<Omit<AttendanceRecord, "id">>;
        Relationships: [];
      };
      webinars: {
        Row: Webinar;
        Insert: Partial<Webinar> & { title: string; scheduled_at: string };
        Update: Partial<Omit<Webinar, "id">>;
        Relationships: [];
      };
      webinar_registrations: {
        Row: WebinarRegistration;
        Insert: Partial<WebinarRegistration> & { webinar_id: string; user_id: string };
        Update: Partial<Omit<WebinarRegistration, "id">>;
        Relationships: [];
      };
      achievements: {
        Row: Achievement;
        Insert: Partial<Achievement> & { title: string };
        Update: Partial<Omit<Achievement, "id">>;
        Relationships: [];
      };
      user_achievements: {
        Row: UserAchievement;
        Insert: Partial<UserAchievement> & { user_id: string; achievement_id: string };
        Update: Partial<Omit<UserAchievement, "id">>;
        Relationships: [];
      };
      exams: {
        Row: Exam;
        Insert: Partial<Exam> & { offering_id: string; title: string };
        Update: Partial<Omit<Exam, "id">>;
        Relationships: [];
      };
      exam_questions: {
        Row: ExamQuestion;
        Insert: Partial<ExamQuestion> & { exam_id: string; question: string; options: string[]; correct_option: number };
        Update: Partial<Omit<ExamQuestion, "id">>;
        Relationships: [];
      };
      exam_attempts: {
        Row: ExamAttempt;
        Insert: Partial<ExamAttempt> & { exam_id: string; user_id: string };
        Update: Partial<Omit<ExamAttempt, "id">>;
        Relationships: [];
      };
      resources: {
        Row: Resource;
        Insert: Partial<Resource> & { title: string; type: ResourceType; url: string };
        Update: Partial<Omit<Resource, "id">>;
        Relationships: [];
      };
      labs: {
        Row: Lab;
        Insert: Partial<Lab> & { offering_id: string; title: string };
        Update: Partial<Omit<Lab, "id">>;
        Relationships: [];
      };
      lab_submissions: {
        Row: LabSubmission;
        Insert: Partial<LabSubmission> & { lab_id: string; user_id: string };
        Update: Partial<Omit<LabSubmission, "id">>;
        Relationships: [];
      };
      leave_requests: {
        Row: LeaveRequest;
        Insert: Partial<LeaveRequest> & { user_id: string; reason: string; start_date: string; end_date: string };
        Update: Partial<Omit<LeaveRequest, "id">>;
        Relationships: [];
      };
      support_tickets: {
        Row: SupportTicket;
        Insert: Partial<SupportTicket> & { user_id: string; subject: string };
        Update: Partial<Omit<SupportTicket, "id">>;
        Relationships: [];
      };
      support_messages: {
        Row: SupportMessage;
        Insert: Partial<SupportMessage> & { ticket_id: string; sender_id: string; message: string };
        Update: Partial<Omit<SupportMessage, "id">>;
        Relationships: [];
      };
      evaluations: {
        Row: Evaluation;
        Insert: Partial<Evaluation> & { user_id: string; offering_id: string };
        Update: Partial<Omit<Evaluation, "id">>;
        Relationships: [];
      };
      research_articles: {
        Row: ResearchArticle;
        Insert: Partial<ResearchArticle> & { title: string };
        Update: Partial<Omit<ResearchArticle, "id">>;
        Relationships: [];
      };
      article_bookmarks: {
        Row: ArticleBookmark;
        Insert: Partial<ArticleBookmark> & { user_id: string; article_id: string };
        Update: Partial<Omit<ArticleBookmark, "id">>;
        Relationships: [];
      };
      security_logs: {
        Row: SecurityLog;
        Insert: Partial<SecurityLog> & { user_id: string; event_type: SecurityEventType };
        Update: Partial<Omit<SecurityLog, "id">>;
        Relationships: [];
      };
      invoices: {
        Row: Invoice;
        Insert: Partial<Invoice> & { user_id: string; amount: number };
        Update: Partial<Omit<Invoice, "id">>;
        Relationships: [];
      };
      payments: {
        Row: Payment;
        Insert: Partial<Payment> & { invoice_id: string; provider: PaymentProvider; amount: number };
        Update: Partial<Omit<Payment, "id">>;
        Relationships: [];
      };
      admission_applications: {
        Row: AdmissionApplication;
        Insert: Partial<AdmissionApplication> & { user_id: string; program: string };
        Update: Partial<Omit<AdmissionApplication, "id">>;
        Relationships: [];
      };
      audit_logs: {
        Row: AuditLog;
        Insert: Partial<AuditLog> & { action: string };
        Update: Partial<Omit<AuditLog, "id">>;
        Relationships: [];
      };
      announcements: {
        Row: Announcement;
        Insert: Partial<Announcement> & { title: string };
        Update: Partial<Omit<Announcement, "id">>;
        Relationships: [];
      };
      email_broadcasts: {
        Row: EmailBroadcast;
        Insert: Partial<EmailBroadcast> & { subject: string };
        Update: Partial<Omit<EmailBroadcast, "id">>;
        Relationships: [];
      };
      site_settings: {
        Row: SiteSetting;
        Insert: Partial<SiteSetting> & { key: string; value: unknown };
        Update: Partial<Omit<SiteSetting, "key">>;
        Relationships: [];
      };
    };
    Views: {
      exam_questions_for_students: {
        Row: ExamQuestionForStudent;
        Relationships: [];
      };
      leaderboard: {
        Row: LeaderboardRow;
        Relationships: [];
      };
    };
    Functions: Record<string, never>;
  };
};
