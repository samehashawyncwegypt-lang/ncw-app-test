"use strict";

window.FoundationDemoMode = true;

const demoStoreKey = "foundation-directory-demo-v1";
const demoSessionKey = "foundation-directory-demo-session-v1";
const demoEmail = "demo@example.test";
const demoPassword = "Demo-Only-2026!";

function today() {
  const date = new Date();
  const offset = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 10);
}

function yearsAgo(years, month = 1, day = 1) {
  return `${new Date().getFullYear() - years}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function seedDemoStore() {
  const members = [
    { id: 1, name: "عضو تجريبي ١", membershipType: "عامل", subscriptionDate: yearsAgo(8, 2, 1), birthDate: yearsAgo(38, 4, 12), job: "موظف إداري", source: "منتدب للمجلس", department: "قسم تجريبي", qualification: "مؤهل تجريبي", contractTag: "بيانات عرض", actualAppointmentDate: yearsAgo(8, 2, 1), assistanceStartDate: null, customRetirementDate: null, retirementSourceOverride: "", retirementFiscalYearOverride: "", retirementAgeOverride: null, paymentMethod: "دفع يدوي", paymentDueDay: 5, paymentStatus: "غير مسجل", notes: "سجل خيالي للاختبار فقط." },
    { id: 2, name: "عضو تجريبي ٢", membershipType: "عامل", subscriptionDate: yearsAgo(12, 6, 1), birthDate: yearsAgo(52, 8, 7), job: "أخصائي تجريبي", source: "باب رابع (متعاقد)", department: "إدارة تجريبية", qualification: "مؤهل تجريبي", contractTag: "بيانات عرض", actualAppointmentDate: yearsAgo(12, 6, 1), assistanceStartDate: null, customRetirementDate: yearsAgo(-5, 5, 1), retirementSourceOverride: "قيمة تجريبية", retirementFiscalYearOverride: "", retirementAgeOverride: null, paymentMethod: "خصم من الراتب", paymentDueDay: 1, paymentStatus: "متأخر", notes: "سجل خيالي للاختبار فقط." },
    { id: 3, name: "عضو تجريبي ٣", membershipType: "منتسب", subscriptionDate: yearsAgo(4, 3, 10), birthDate: yearsAgo(31, 11, 20), job: "منتسب تجريبي", source: "منتدب للمجلس", department: "قسم تجريبي", qualification: "مؤهل تجريبي", contractTag: "بيانات عرض", actualAppointmentDate: null, assistanceStartDate: yearsAgo(4, 3, 10), customRetirementDate: null, retirementSourceOverride: "", retirementFiscalYearOverride: "", retirementAgeOverride: null, paymentMethod: "دفع يدوي", paymentDueDay: 12, paymentStatus: "منتظم", notes: "سجل خيالي للاختبار فقط." },
    { id: 4, name: "عضو تجريبي ٤", membershipType: "اشتراك فقط", subscriptionDate: yearsAgo(3, 9, 15), birthDate: null, job: "غير مسجل", source: "بيانات عرض", department: "", qualification: "", contractTag: "", actualAppointmentDate: null, assistanceStartDate: null, customRetirementDate: null, retirementSourceOverride: "", retirementFiscalYearOverride: "", retirementAgeOverride: null, paymentMethod: "دفع يدوي", paymentDueDay: 20, paymentStatus: "غير مسجل", notes: "سجل خيالي للاختبار فقط." },
    { id: 5, name: "عضو تجريبي ٥", membershipType: "عامل", subscriptionDate: yearsAgo(24, 1, 1), birthDate: yearsAgo(62, 2, 3), job: "موظف تجريبي", source: "باب رابع (متعاقد)", department: "قسم تجريبي", qualification: "مؤهل تجريبي", contractTag: "بيانات عرض", actualAppointmentDate: yearsAgo(24, 1, 1), assistanceStartDate: null, customRetirementDate: yearsAgo(-1, 1, 1), retirementSourceOverride: "قيمة تجريبية", retirementFiscalYearOverride: "", retirementAgeOverride: 63, paymentMethod: "خصم من الراتب", paymentDueDay: 1, paymentStatus: "منتظم", notes: "سجل خيالي للاختبار فقط." },
    { id: 6, name: "عضو تجريبي ٦", membershipType: "منتسب", subscriptionDate: yearsAgo(2, 7, 1), birthDate: yearsAgo(26, 6, 18), job: "منتسب تجريبي", source: "بيانات عرض", department: "قسم تجريبي", qualification: "مؤهل تجريبي", contractTag: "بيانات عرض", actualAppointmentDate: null, assistanceStartDate: yearsAgo(2, 7, 1), customRetirementDate: null, retirementSourceOverride: "", retirementFiscalYearOverride: "", retirementAgeOverride: null, paymentMethod: "دفع يدوي", paymentDueDay: 15, paymentStatus: "غير مسجل", notes: "سجل خيالي للاختبار فقط." },
    { id: 7, name: "عضو تجريبي ٧", membershipType: "عامل", subscriptionDate: yearsAgo(16, 5, 1), birthDate: yearsAgo(45, 9, 2), job: "محاسب تجريبي", source: "منتدب للمجلس", department: "قسم تجريبي", qualification: "مؤهل تجريبي", contractTag: "بيانات عرض", actualAppointmentDate: yearsAgo(16, 5, 1), assistanceStartDate: null, customRetirementDate: null, retirementSourceOverride: "", retirementFiscalYearOverride: "", retirementAgeOverride: null, paymentMethod: "دفع يدوي", paymentDueDay: 9, paymentStatus: "متأخر", notes: "سجل خيالي للاختبار فقط." },
    { id: 8, name: "عضو تجريبي ٨", membershipType: "عامل", subscriptionDate: yearsAgo(6, 11, 1), birthDate: yearsAgo(34, 3, 22), job: "موظف تجريبي", source: "بيانات عرض", department: "إدارة تجريبية", qualification: "مؤهل تجريبي", contractTag: "بيانات عرض", actualAppointmentDate: yearsAgo(6, 11, 1), assistanceStartDate: null, customRetirementDate: null, retirementSourceOverride: "", retirementFiscalYearOverride: "", retirementAgeOverride: null, paymentMethod: "خصم من الراتب", paymentDueDay: 1, paymentStatus: "غير مسجل", notes: "سجل خيالي للاختبار فقط." }
  ];
  return {
    version: 1,
    members,
    archivedMembers: [],
    payments: [
      { id: 1, memberId: 1, amount: 25, paymentDate: today(), method: "حركة تجريبية", reference: "DEMO-001", notes: "بيانات خيالية", createdBy: demoEmail }
    ],
    users: [{ id: 1, email: demoEmail, role: "admin", businessRole: "admin", isActive: true }],
    audit: [{ actor: demoEmail, action: "تهيئة بيانات العرض", entityType: "demo", entityId: "1", createdAt: new Date().toISOString() }],
    settings: {
      activeSubscriptionFee: 50,
      activeEmergencyFee: 5,
      activeFellowshipFee: 5,
      associateCurrentFee: 30,
      socialGrantsBudget: 1000,
      financialRulesVerified: false,
      customBudgetItems: [
        { id: "bi_grants", title: "إعانات تجريبية", category: "اجتماعي", amount: 1000, isRecoverableLoan: false },
        { id: "bi_loan", title: "قروض تجريبية", category: "قروض", amount: 2500, isRecoverableLoan: true }
      ]
    },
    subscriptions: [],
    solidarityEvents: [],
    loans: [
      { id: 1, memberId: 2, amount: 1200, purpose: "طلب قرض تجريبي", requestDate: yearsAgo(0, 11, 10), monthsCount: 12, status: "قيد المراجعة", paidInstallments: 0 },
      { id: 2, memberId: 5, amount: 900, purpose: "قرض توضيحي", requestDate: yearsAgo(1, 4, 5), monthsCount: 6, status: "معتمد وجارٍ السداد", paidInstallments: 2 }
    ],
    grants: [
      { id: 1, memberId: 3, type: "إعانة تجريبية", amount: 250, requestDate: today(), documentsSummary: "مستندات افتراضية", status: "طلب جديد", disbursedDate: null }
    ],
    distributions: [
      { id: 1, type: "حملة تجريبية", title: "توزيع موسمي تجريبي", seasonYear: String(new Date().getFullYear()), scheduledDate: today(), unitCost: 80, budgetAllocated: 640, memberIds: [1, 2, 3, 4, 5, 6, 7, 8] }
    ],
    decisions: [
      { id: 1, meetingNumber: "DEMO-01", decisionDate: today(), title: "قرار تجريبي", summary: "هذا نص توضيحي خيالي لا يمثل قرارًا حقيقيًا.", approvedBy: "اعتماد تجريبي", isPinned: true }
    ]
  };
}

function loadStore() {
  const saved = localStorage.getItem(demoStoreKey);
  if (!saved) {
    const initial = seedDemoStore();
    localStorage.setItem(demoStoreKey, JSON.stringify(initial));
    return initial;
  }
  try {
    const parsed = JSON.parse(saved);
    if (parsed.version !== 1 || !Array.isArray(parsed.members) || !Array.isArray(parsed.payments)) {
      throw new Error("بيانات العرض غير مكتملة.");
    }
    if (!Array.isArray(parsed.solidarityEvents)) parsed.solidarityEvents = [];
    return parsed;
  } catch (error) {
    console.error("Could not read the browser demo data:", error);
    localStorage.removeItem(demoStoreKey);
    window.alert("تعذرت قراءة بيانات العرض السابقة. أُعيد تحميل عينات خيالية جديدة.");
    const initial = seedDemoStore();
    localStorage.setItem(demoStoreKey, JSON.stringify(initial));
    return initial;
  }
}

let store = loadStore();

function persist() {
  localStorage.setItem(demoStoreKey, JSON.stringify(store));
}

function currentUser() {
  return { authenticated: true, email: demoEmail, role: "admin", businessRole: "admin" };
}

function jsonResponse(value, status = 200) {
  return new Response(JSON.stringify(value), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8" }
  });
}

function errorResponse(message, status = 400) {
  return jsonResponse({ message }, status);
}

function noContent() {
  return new Response(null, { status: 204 });
}

function readBody(init) {
  if (init?.body instanceof FormData) {
    const formData = {};
    for (const [key, value] of init.body.entries()) {
      formData[key] = typeof File !== "undefined" && value instanceof File
        ? { name: value.name, type: value.type, size: value.size }
        : String(value);
    }
    return formData;
  }
  if (!init || typeof init.body !== "string" || !init.body) return {};
  return JSON.parse(init.body);
}

function audit(action, entityType, entityId) {
  store.audit.unshift({
    actor: demoEmail,
    action,
    entityType,
    entityId: String(entityId),
    createdAt: new Date().toISOString()
  });
}

function findMember(id, includeArchived = false) {
  const member = store.members.find((item) => item.id === Number(id));
  if (member && !member.archived) return member;
  return includeArchived ? store.archivedMembers.find((item) => item.id === Number(id)) : null;
}

function ageOf(birthDate) {
  if (!birthDate) return null;
  const birth = new Date(`${birthDate}T00:00:00`);
  if (Number.isNaN(birth.getTime())) return null;
  const now = new Date();
  return now.getFullYear() - birth.getFullYear() -
    (now.getMonth() < birth.getMonth() || (now.getMonth() === birth.getMonth() && now.getDate() < birth.getDate()) ? 1 : 0);
}

function memberView(member) {
  return {
    ...member,
    nationalIdLast4: null,
    hasNationalId: false,
    age: ageOf(member.birthDate)
  };
}

function activeMembers() {
  return store.members.filter((member) => !member.archived);
}

function summaryFor(members = activeMembers()) {
  const payments = store.payments;
  return {
    total: members.length,
    workers: members.filter((member) => member.membershipType === "عامل").length,
    associates: members.filter((member) => member.membershipType === "منتسب").length,
    missingNationalIds: members.length,
    missingBirthDates: members.filter((member) => !member.birthDate).length,
    unrecordedPaymentStatus: members.filter((member) => !member.paymentStatus || member.paymentStatus === "غير مسجل").length,
    paymentTotals: {
      count: payments.length,
      amount: payments.reduce((sum, payment) => sum + Number(payment.amount || 0), 0)
    }
  };
}

function ageCategory(age) {
  if (age === null) return "";
  if (age < 30) return "أقل من 30";
  if (age < 40) return "30-40";
  if (age < 50) return "40-50";
  if (age < 60) return "50-60";
  return "60 فأكثر";
}

function searchMembers(body) {
  const query = String(body.query || "").trim().toLocaleLowerCase("ar");
  let matches = activeMembers().filter((member) => {
    const searchable = [member.name, member.job, member.source, member.department, member.id].join(" ").toLocaleLowerCase("ar");
    return (!query || searchable.includes(query)) &&
      (!body.membershipType || member.membershipType === body.membershipType) &&
      (!body.source || member.source === body.source) &&
      (!body.paymentStatus || member.paymentStatus === body.paymentStatus) &&
      (!body.ageCategory || ageCategory(ageOf(member.birthDate)) === body.ageCategory);
  });
  const sortBy = body.sortBy || "name";
  matches.sort((left, right) => {
    if (sortBy === "id") return left.id - right.id;
    if (sortBy === "job") return String(left.job || "").localeCompare(String(right.job || ""), "ar");
    if (sortBy === "age") return (ageOf(right.birthDate) ?? -1) - (ageOf(left.birthDate) ?? -1);
    return left.name.localeCompare(right.name, "ar");
  });
  const pageSize = Math.max(1, Math.min(100, Number(body.pageSize) || 25));
  const pageCount = Math.max(1, Math.ceil(matches.length / pageSize));
  const page = Math.max(1, Math.min(pageCount, Number(body.page) || 1));
  return {
    members: matches.slice((page - 1) * pageSize, page * pageSize).map(memberView),
    total: matches.length,
    page,
    pageSize,
    pageCount,
    summary: summaryFor()
  };
}

function csvResponse(body) {
  const rows = [["رقم العضوية", "الاسم", "نوع العضوية", "الوظيفة", "المصدر", "حالة السداد"]];
  const members = searchMembers({ ...body, page: 1, pageSize: 100 }).members;
  members.forEach((member) => rows.push([
    member.id,
    member.name,
    member.membershipType,
    member.job || "",
    member.source || "",
    member.paymentStatus || "غير مسجل"
  ]));
  const csv = `\uFEFF${rows.map((row) => row.map((field) => `"${String(field).replace(/"/g, '""')}"`).join(",")).join("\r\n")}`;
  return new Response(csv, { status: 200, headers: { "Content-Type": "text/csv; charset=utf-8" } });
}

function financeSettings() {
  const settings = store.settings;
  const workers = activeMembers().filter((member) => member.membershipType === "عامل").length;
  const associates = activeMembers().filter((member) => member.membershipType === "منتسب").length;
  const paid = store.subscriptions.filter((record) => record.isPaid);
  const sumField = (field) => paid.reduce((sum, record) => sum + Number(record[field] || 0), 0);
  const paidEventCharges = store.solidarityEvents.flatMap((item) => item.charges || [])
    .filter((charge) => charge.isPaid);
  const eventSolidarityTotal = paidEventCharges.reduce((sum, charge) => sum + Number(charge.amount || 0), 0);
  const collected = sumField("subscriptionAmount") + sumField("solidarityAmount") +
    sumField("emergencyAmount") + sumField("fellowshipAmount") + eventSolidarityTotal;
  return {
    settings: {
      ...settings,
      effectiveBudgetItems: settings.customBudgetItems.map((item) => ({ ...item }))
    },
    expectedMonthlyCollection: workers * (
      Number(settings.activeSubscriptionFee) +
      Number(settings.activeEmergencyFee) + Number(settings.activeFellowshipFee)
    ) + associates * Number(settings.associateCurrentFee),
    subscriptionFund: sumField("subscriptionAmount"),
    solidarityFund: sumField("solidarityAmount") + eventSolidarityTotal,
    emergencyFund: sumField("emergencyAmount"),
    fellowshipFund: sumField("fellowshipAmount"),
    memberCount: workers + associates,
    activeWorkers: workers,
    associates,
    bankShare: collected * 0.5,
    projectsShare: collected * 0.3,
    liquidityShare: collected * 0.2
  };
}

function loanView(loan) {
  const installment = Number(loan.amount) / Number(loan.monthsCount || 1);
  const remainingAmount = Math.max(0, Number(loan.amount) - installment * Number(loan.paidInstallments || 0));
  return {
    ...loan,
    memberName: findMember(loan.memberId, true)?.name || "عضو غير متاح",
    remainingAmount
  };
}

function datePlusMonths(dateValue, months) {
  const date = new Date(`${dateValue}T00:00:00Z`);
  date.setUTCMonth(date.getUTCMonth() + months);
  return date.toISOString().slice(0, 10);
}

function loanInstallments(loan) {
  const count = Number(loan.monthsCount) || 1;
  const regularAmount = Math.round((Number(loan.amount) / count) * 100) / 100;
  return Array.from({ length: count }, (_, index) => ({
    installmentNumber: index + 1,
    dueDate: datePlusMonths(loan.requestDate, index + 1),
    amount: index === count - 1 ? Number(loan.amount) - regularAmount * (count - 1) : regularAmount,
    isPaid: index < Number(loan.paidInstallments || 0),
    paidDate: index < Number(loan.paidInstallments || 0) ? today() : null
  }));
}

async function handleDemoApi(url, init) {
  const method = (init?.method || "GET").toUpperCase();
  const path = url.pathname;
  let body;
  try {
    body = readBody(init);
  } catch {
    return errorResponse("تعذر قراءة بيانات الطلب التجريبي.", 400);
  }

  if (path === "/api/antiforgery" && method === "GET") return jsonResponse({ token: "demo-token" });
  if (path === "/api/auth/me" && method === "GET") {
    return jsonResponse(sessionStorage.getItem(demoSessionKey) === "active"
      ? currentUser()
      : { authenticated: false });
  }
  if (path === "/api/auth/login" && method === "POST") {
    if (String(body.email || "").toLowerCase() !== demoEmail || body.password !== demoPassword) {
      return errorResponse("بيانات دخول العرض غير صحيحة. استخدم البيانات التجريبية الظاهرة.", 401);
    }
    sessionStorage.setItem(demoSessionKey, "active");
    return jsonResponse(currentUser());
  }
  if (path === "/api/auth/logout" && method === "POST") {
    sessionStorage.removeItem(demoSessionKey);
    return noContent();
  }
  if (path === "/api/auth/change-password" && method === "POST") {
    return errorResponse("تغيير كلمات المرور غير متاح في العرض التجريبي.", 400);
  }

  if (sessionStorage.getItem(demoSessionKey) !== "active") {
    return errorResponse("سجّل الدخول إلى العرض التجريبي أولًا.", 401);
  }

  if (path === "/api/members/search" && method === "POST") return jsonResponse(searchMembers(body));
  if (path === "/api/members/export" && method === "POST") return csvResponse(body);

  if (path === "/api/admin/users" && method === "GET") return jsonResponse(store.users);
  if (path === "/api/admin/audit" && method === "GET") return jsonResponse(store.audit.slice(0, 50));
  if (path === "/api/admin/archived-members" && method === "GET") return jsonResponse(store.archivedMembers.map(memberView));
  if (path === "/api/admin/backup" && method === "POST") {
    return errorResponse("النسخ الاحتياطي الحقيقي غير متاح في العرض التجريبي.", 403);
  }
  if (path.startsWith("/api/admin/import/")) {
    return errorResponse("استيراد الملفات معطل في العرض التجريبي. لا ترفع بيانات حقيقية.", 403);
  }
  if (path === "/api/admin/users" && method === "POST") {
    const email = String(body.email || "").trim().toLowerCase();
    if (!email || store.users.some((user) => user.email === email)) return errorResponse("أدخل بريدًا تجريبيًا جديدًا.");
    const user = { id: Math.max(0, ...store.users.map((item) => item.id)) + 1, email, role: "staff", businessRole: body.businessRole || "staff", isActive: true };
    store.users.push(user);
    audit("إنشاء حساب عرض تجريبي", "user", user.id);
    persist();
    return jsonResponse(user, 201);
  }
  const userActive = path.match(/^\/api\/admin\/users\/(\d+)\/active$/);
  if (userActive && method === "PUT") {
    const user = store.users.find((item) => item.id === Number(userActive[1]));
    if (!user || user.id === 1) return errorResponse("لا يمكن تغيير حساب العرض الأساسي.", 404);
    user.isActive = Boolean(body.active);
    audit(user.isActive ? "تفعيل حساب عرض" : "إيقاف حساب عرض", "user", user.id);
    persist();
    return noContent();
  }

  if (path === "/api/finance/settings" && method === "GET") return jsonResponse(financeSettings());
  if (path === "/api/finance/settings" && method === "PUT") {
    const updated = body.settings;
    if (!updated || !Number.isFinite(Number(updated.activeSubscriptionFee))) return errorResponse("تحقق من إعدادات العرض.");
    store.settings = { ...store.settings, ...updated };
    audit("تعديل إعدادات عرض", "finance", "settings");
    persist();
    return noContent();
  }

  if (path === "/api/finance/solidarity/events" && method === "GET") {
    return jsonResponse(store.solidarityEvents.map((item) => {
      const charges = item.charges || [];
      return {
        id: item.id,
        affectedMemberId: item.affectedMemberId,
        affectedMemberName: findMember(item.affectedMemberId, true)?.name || "عضو غير متاح",
        eventType: item.eventType,
        eventDate: item.eventDate,
        letterReference: item.letterReference,
        letterName: item.letterName,
        chargeCount: charges.length,
        paidCount: charges.filter((charge) => charge.isPaid).length,
        totalAmount: charges.reduce((sum, charge) => sum + Number(charge.amount || 0), 0),
        collectedAmount: charges.filter((charge) => charge.isPaid)
          .reduce((sum, charge) => sum + Number(charge.amount || 0), 0)
      };
    }));
  }
  if (path === "/api/finance/solidarity/events" && method === "POST") {
    const member = findMember(body.affectedMemberId);
    if (!member || !["تقاعد", "وفاة"].includes(String(body.eventType)) ||
        !body.eventDate || !String(body.letterReference || "").trim() ||
        !String(body.letter?.name || "").toLowerCase().endsWith(".pdf")) {
      return errorResponse("تحقق من نوع الحالة والعضو والتاريخ ومرجع وملف خطاب PDF.");
    }
    const amount = 200;
    const eventId = Math.max(0, ...store.solidarityEvents.map((item) => item.id)) + 1;
    const charges = activeMembers().map((activeMember, index) => ({
      id: eventId * 10000 + index + 1,
      memberId: activeMember.id,
      memberName: activeMember.name,
      amount,
      isPaid: false,
      paidDate: null,
      receiptNumber: ""
    }));
    store.solidarityEvents.unshift({
      id: eventId,
      affectedMemberId: member.id,
      eventType: String(body.eventType),
      eventDate: String(body.eventDate),
      letterReference: String(body.letterReference).trim(),
      letterName: "مرفق تجريبي غير محفوظ",
      charges
    });
    audit("إنشاء مستحقات تكافل تجريبية", "solidarity_event", eventId);
    persist();
    return jsonResponse({ id: eventId }, 201);
  }
  const solidarityChargesPath = path.match(/^\/api\/finance\/solidarity\/events\/(\d+)\/charges$/);
  if (solidarityChargesPath && method === "GET") {
    const event = store.solidarityEvents.find((item) => item.id === Number(solidarityChargesPath[1]));
    return event ? jsonResponse(event.charges || []) : errorResponse("حالة التكافل التجريبية غير موجودة.", 404);
  }
  if (/^\/api\/finance\/solidarity\/events\/\d+\/letter$/.test(path) && method === "GET") {
    return errorResponse("لا تُحفظ الملفات في العرض التجريبي.", 403);
  }
  const solidarityChargePayment = path.match(/^\/api\/finance\/solidarity\/charges\/(\d+)\/payment$/);
  if (solidarityChargePayment && method === "POST") {
    const charge = store.solidarityEvents.flatMap((item) => item.charges || [])
      .find((item) => item.id === Number(solidarityChargePayment[1]));
    if (!charge || charge.isPaid) return errorResponse("مستحق التكافل غير موجود أو سبق تأكيده.", 409);
    if (!body.paidDate) return errorResponse("تاريخ تأكيد الخصم مطلوب.");
    charge.isPaid = true;
    charge.paidDate = String(body.paidDate);
    charge.receiptNumber = String(body.receiptNumber || "");
    audit("تأكيد خصم تكافل تجريبي", "solidarity_charge", charge.id);
    persist();
    return noContent();
  }

  const subscriptionPayment = path.match(/^\/api\/finance\/subscriptions\/(\d+)\/([^/]+)\/payment$/);
  if (subscriptionPayment && method === "POST") {
    const record = store.subscriptions.find((item) => item.memberId === Number(subscriptionPayment[1]) && item.monthKey === decodeURIComponent(subscriptionPayment[2]));
    if (!record) return errorResponse("المستحق التجريبي غير موجود.", 404);
    Object.assign(record, {
      subscriptionAmount: Number(body.subscriptionAmount || 0),
      solidarityAmount: Number(body.solidarityAmount || 0),
      emergencyAmount: Number(body.emergencyAmount || 0),
      fellowshipAmount: Number(body.fellowshipAmount || 0),
      paidDate: body.paidDate || today(),
      receiptNumber: String(body.receiptNumber || ""),
      isPaid: true
    });
    record.totalAmount = record.subscriptionAmount + record.solidarityAmount + record.emergencyAmount + record.fellowshipAmount;
    audit("تسجيل تحصيل اشتراك تجريبي", "subscription", record.memberId);
    persist();
    return noContent();
  }
  if (path === "/api/finance/subscriptions/collect" && method === "POST") {
    const monthKey = String(body.monthKey || "");
    if (!/^\d{4}-\d{2}$/.test(monthKey)) return errorResponse("أدخل شهرًا صحيحًا.");
    if (!store.settings.financialRulesVerified) return errorResponse("اعتمد رسوم العرض من تبويب المالية قبل إنشاء المستحقات.");
    let created = 0;
    activeMembers().forEach((member) => {
      if (store.subscriptions.some((item) => item.memberId === member.id && item.monthKey === monthKey)) return;
      const associate = member.membershipType === "منتسب";
      const worker = member.membershipType === "عامل";
      const record = {
        memberId: member.id,
        memberName: member.name,
        monthKey,
        subscriptionAmount: worker ? Number(store.settings.activeSubscriptionFee) : associate ? Number(store.settings.associateCurrentFee) : 0,
        solidarityAmount: 0,
        emergencyAmount: worker ? Number(store.settings.activeEmergencyFee) : 0,
        fellowshipAmount: worker ? Number(store.settings.activeFellowshipFee) : 0,
        isPaid: false,
        paidDate: null,
        receiptNumber: ""
      };
      record.totalAmount = record.subscriptionAmount + record.emergencyAmount + record.fellowshipAmount;
      store.subscriptions.push(record);
      created += 1;
    });
    audit("إنشاء مستحقات عرض تجريبية", "subscription", monthKey);
    persist();
    return jsonResponse({ created });
  }
  const subscriptionsForMonth = path.match(/^\/api\/finance\/subscriptions\/([^/]+)$/);
  if (subscriptionsForMonth && method === "GET") {
    const monthKey = decodeURIComponent(subscriptionsForMonth[1]);
    return jsonResponse(store.subscriptions.filter((item) => item.monthKey === monthKey));
  }

  if (path === "/api/finance/loans" && method === "GET") return jsonResponse(store.loans.map(loanView));
  if (path === "/api/finance/loans" && method === "POST") {
    const member = findMember(body.memberId);
    if (!member || Number(body.amount) <= 0 || Number(body.monthsCount) < 1) return errorResponse("تحقق من رقم العضوية والمبلغ وعدد الأقساط.");
    const loan = {
      id: Math.max(0, ...store.loans.map((item) => item.id)) + 1,
      memberId: member.id,
      amount: Number(body.amount),
      purpose: String(body.purpose || ""),
      requestDate: body.requestDate || today(),
      monthsCount: Number(body.monthsCount),
      status: "قيد المراجعة",
      paidInstallments: 0
    };
    store.loans.unshift(loan);
    audit("تسجيل قرض تجريبي", "loan", loan.id);
    persist();
    return noContent();
  }
  const loanNextPayment = path.match(/^\/api\/finance\/loans\/(\d+)\/installments\/next-payment$/);
  if (loanNextPayment && method === "POST") {
    const loan = store.loans.find((item) => item.id === Number(loanNextPayment[1]));
    if (!loan) return errorResponse("القرض التجريبي غير موجود.", 404);
    loan.paidInstallments = Math.min(Number(loan.monthsCount), Number(loan.paidInstallments || 0) + 1);
    if (loanView(loan).remainingAmount <= 0) loan.status = "مسدد بالكامل";
    audit("تسجيل قسط تجريبي", "loan", loan.id);
    persist();
    return noContent();
  }
  const loanInstallmentsPath = path.match(/^\/api\/finance\/loans\/(\d+)\/installments$/);
  if (loanInstallmentsPath && method === "GET") {
    const loan = store.loans.find((item) => item.id === Number(loanInstallmentsPath[1]));
    return loan ? jsonResponse(loanInstallments(loan)) : errorResponse("القرض التجريبي غير موجود.", 404);
  }
  const loanStatusPath = path.match(/^\/api\/finance\/loans\/(\d+)\/status$/);
  if (loanStatusPath && method === "PUT") {
    const loan = store.loans.find((item) => item.id === Number(loanStatusPath[1]));
    if (!loan) return errorResponse("القرض التجريبي غير موجود.", 404);
    loan.status = String(body.status || loan.status);
    audit("تحديث حالة قرض تجريبي", "loan", loan.id);
    persist();
    return noContent();
  }

  if (path === "/api/finance/grants" && method === "GET") {
    return jsonResponse(store.grants.map((grant) => ({ ...grant, memberName: findMember(grant.memberId, true)?.name || "عضو غير متاح" })));
  }
  if (path === "/api/finance/grants" && method === "POST") {
    const member = findMember(body.memberId);
    if (!member || Number(body.amount) <= 0) return errorResponse("تحقق من رقم العضوية والمبلغ.");
    const grant = { id: Math.max(0, ...store.grants.map((item) => item.id)) + 1, memberId: member.id, type: String(body.type || "إعانة تجريبية"), amount: Number(body.amount), requestDate: body.requestDate || today(), documentsSummary: String(body.documentsSummary || ""), status: "طلب جديد", disbursedDate: null };
    store.grants.unshift(grant);
    audit("تسجيل إعانة تجريبية", "grant", grant.id);
    persist();
    return noContent();
  }
  const grantStatusPath = path.match(/^\/api\/finance\/grants\/(\d+)\/status$/);
  if (grantStatusPath && method === "PUT") {
    const grant = store.grants.find((item) => item.id === Number(grantStatusPath[1]));
    if (!grant) return errorResponse("طلب الإعانة التجريبي غير موجود.", 404);
    grant.status = String(body.status || grant.status);
    grant.disbursedDate = body.disbursedDate || null;
    audit("تحديث حالة إعانة تجريبية", "grant", grant.id);
    persist();
    return noContent();
  }

  if (path === "/api/finance/distributions" && method === "GET") {
    return jsonResponse(store.distributions.map((item) => ({ ...item, recipientCount: item.memberIds.length })));
  }
  if (path === "/api/finance/distributions" && method === "POST") {
    const record = { id: Math.max(0, ...store.distributions.map((item) => item.id)) + 1, type: String(body.type || ""), title: String(body.title || ""), seasonYear: String(body.seasonYear || ""), scheduledDate: body.scheduledDate || today(), unitCost: Number(body.unitCost || 0), budgetAllocated: Number(body.budgetAllocated || 0), memberIds: Array.isArray(body.memberIds) ? body.memberIds : [] };
    store.distributions.unshift(record);
    audit("إضافة حملة تجريبية", "distribution", record.id);
    persist();
    return noContent();
  }
  const distributionPath = path.match(/^\/api\/finance\/distributions\/(\d+)$/);
  if (distributionPath && method === "DELETE") {
    store.distributions = store.distributions.filter((item) => item.id !== Number(distributionPath[1]));
    audit("حذف حملة تجريبية", "distribution", distributionPath[1]);
    persist();
    return noContent();
  }

  if (path === "/api/finance/retirement" && method === "GET") {
    const report = activeMembers().filter((member) => member.customRetirementDate || member.retirementFiscalYearOverride).map((member) => {
      const age = ageOf(member.birthDate);
      const years = member.subscriptionDate ? Math.max(0, (Date.now() - new Date(`${member.subscriptionDate}T00:00:00`).getTime()) / (365.25 * 86400000)) : 0;
      return {
        memberId: member.id,
        name: member.name,
        membershipType: member.membershipType,
        retirementDate: member.customRetirementDate || "غير محدد",
        fiscalYear: member.retirementFiscalYearOverride || String(new Date().getFullYear() + 1),
        membershipYears: years,
        benefitBracket: years >= 20 ? "شريحة تجريبية ٣" : years >= 10 ? "شريحة تجريبية ٢" : "شريحة تجريبية ١",
        finalPayableAmount: Math.max(0, years * 100),
        hasDateMismatch: false,
        assumedJoinDate: false,
        isEligible: age === null || age >= 60,
        isPressureYear: false
      };
    });
    return jsonResponse(report);
  }
  if (path === "/api/finance/actuarial-projection" && method === "GET") {
    const year = new Date().getFullYear();
    return jsonResponse([0, 1, 2].map((offset) => ({
      fiscalYear: `${year + offset}/${year + offset + 1}`,
      retireesCount: Math.max(1, 3 - offset),
      rawTotalPayout: 15000 + offset * 2500,
      phasedTotalPayout: 12000 + offset * 2000,
      expectedAnnualContributions: 30000 - offset * 2500,
      netSurplusOrDeficit: 18000 - offset * 4500
    })));
  }
  if (path === "/api/finance/reminders" && method === "GET") {
    return jsonResponse(activeMembers().filter((member) => member.paymentMethod === "دفع يدوي").slice(0, 4).map((member, index) => ({
      memberId: member.id,
      name: member.name,
      dueDate: `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, "0")}-${String(member.paymentDueDay || 1).padStart(2, "0")}`,
      monthlyFee: Number(store.settings.activeSubscriptionFee),
      daysOffset: index * 3,
      urgency: index === 0 ? "تجريبية" : "عادية",
      message: "رسالة تذكير توضيحية فقط؛ لا يتم إرسال أي رسالة."
    })));
  }
  if (path === "/api/finance/board-decisions" && method === "GET") {
    return jsonResponse([...store.decisions].sort((a, b) => Number(b.isPinned) - Number(a.isPinned) || b.decisionDate.localeCompare(a.decisionDate)));
  }
  if (path === "/api/finance/board-decisions" && method === "POST") {
    const decision = { id: Math.max(0, ...store.decisions.map((item) => item.id)) + 1, meetingNumber: String(body.meetingNumber || ""), decisionDate: body.decisionDate || today(), title: String(body.title || ""), summary: String(body.summary || ""), approvedBy: String(body.approvedBy || ""), isPinned: Boolean(body.isPinned) };
    store.decisions.unshift(decision);
    audit("إضافة قرار تجريبي", "decision", decision.id);
    persist();
    return noContent();
  }

  const memberPayments = path.match(/^\/api\/members\/(\d+)\/payments$/);
  if (memberPayments && method === "GET") {
    return jsonResponse(store.payments.filter((payment) => payment.memberId === Number(memberPayments[1])));
  }
  if (memberPayments && method === "POST") {
    const member = findMember(memberPayments[1]);
    if (!member || Number(body.amount) <= 0 || !body.paymentDate || !body.method) return errorResponse("تحقق من العضو ومبلغ وتاريخ وطريقة الدفعة.");
    const payment = { id: Math.max(0, ...store.payments.map((item) => item.id)) + 1, memberId: member.id, amount: Number(body.amount), paymentDate: body.paymentDate, method: String(body.method), reference: String(body.reference || ""), notes: String(body.notes || ""), createdBy: demoEmail };
    store.payments.unshift(payment);
    audit("تسجيل دفعة تجريبية", "member", member.id);
    persist();
    return noContent();
  }

  const memberArchive = path.match(/^\/api\/members\/(\d+)\/(archive|restore)$/);
  if (memberArchive && method === "POST") {
    const id = Number(memberArchive[1]);
    if (memberArchive[2] === "archive") {
      const index = store.members.findIndex((member) => member.id === id);
      if (index < 0) return errorResponse("العضو التجريبي غير موجود.", 404);
      const [member] = store.members.splice(index, 1);
      store.archivedMembers.push(member);
      audit("أرشفة عضو تجريبي", "member", id);
    } else {
      const index = store.archivedMembers.findIndex((member) => member.id === id);
      if (index < 0) return errorResponse("السجل المؤرشف غير موجود.", 404);
      const [member] = store.archivedMembers.splice(index, 1);
      store.members.push(member);
      audit("استعادة عضو تجريبي", "member", id);
    }
    persist();
    return noContent();
  }

  const memberPath = path.match(/^\/api\/members\/(\d+)$/);
  if (memberPath && (method === "PUT" || method === "GET")) {
    const member = findMember(memberPath[1]);
    if (!member) return errorResponse("العضو التجريبي غير موجود.", 404);
    if (method === "GET") return jsonResponse(memberView(member));
    if (String(body.nationalId || "").trim()) return errorResponse("الرقم القومي معطل في العرض التجريبي؛ لا تدخل بيانات حقيقية.");
    Object.assign(member, {
      name: String(body.name || member.name),
      membershipType: String(body.membershipType || member.membershipType),
      subscriptionDate: body.subscriptionDate || null,
      birthDate: body.birthDate || null,
      job: String(body.job || ""),
      source: String(body.source || ""),
      paymentStatus: String(body.paymentStatus || "غير مسجل"),
      notes: String(body.notes || ""),
      department: String(body.department || ""),
      qualification: String(body.qualification || ""),
      contractTag: String(body.contractTag || ""),
      actualAppointmentDate: body.actualAppointmentDate || null,
      assistanceStartDate: body.assistanceStartDate || null,
      customRetirementDate: body.customRetirementDate || null,
      retirementSourceOverride: String(body.retirementSourceOverride || ""),
      retirementFiscalYearOverride: String(body.retirementFiscalYearOverride || ""),
      retirementAgeOverride: body.retirementAgeOverride || null,
      paymentMethod: String(body.paymentMethod || "خصم من الراتب"),
      paymentDueDay: Number(body.paymentDueDay || 1)
    });
    audit("تعديل عضو تجريبي", "member", member.id);
    persist();
    return noContent();
  }
  if (path === "/api/members" && method === "POST") {
    if (String(body.nationalId || "").trim()) return errorResponse("الرقم القومي معطل في العرض التجريبي؛ لا تدخل بيانات حقيقية.");
    if (!String(body.name || "").trim() || !String(body.membershipType || "").trim()) return errorResponse("الاسم ونوع العضوية مطلوبان.");
    const member = {
      id: Math.max(0, ...store.members.map((item) => item.id), ...store.archivedMembers.map((item) => item.id)) + 1,
      name: String(body.name).trim(),
      membershipType: String(body.membershipType),
      subscriptionDate: body.subscriptionDate || null,
      birthDate: body.birthDate || null,
      job: String(body.job || ""),
      source: String(body.source || ""),
      department: String(body.department || ""),
      qualification: String(body.qualification || ""),
      contractTag: String(body.contractTag || ""),
      actualAppointmentDate: body.actualAppointmentDate || null,
      assistanceStartDate: body.assistanceStartDate || null,
      customRetirementDate: body.customRetirementDate || null,
      retirementSourceOverride: String(body.retirementSourceOverride || ""),
      retirementFiscalYearOverride: String(body.retirementFiscalYearOverride || ""),
      retirementAgeOverride: body.retirementAgeOverride || null,
      paymentMethod: String(body.paymentMethod || "خصم من الراتب"),
      paymentDueDay: Number(body.paymentDueDay || 1),
      paymentStatus: String(body.paymentStatus || "غير مسجل"),
      notes: String(body.notes || ""),
      archived: false
    };
    store.members.push(member);
    audit("إضافة عضو تجريبي", "member", member.id);
    persist();
    return jsonResponse(memberView(member), 201);
  }

  return errorResponse("هذه العملية غير متاحة في العرض التجريبي.", 501);
}

const originalFetch = window.fetch.bind(window);
window.fetch = async (input, init = {}) => {
  const url = new URL(input instanceof Request ? input.url : input, window.location.href);
  if (!url.pathname.startsWith("/api/")) return originalFetch(input, init);
  try {
    return await handleDemoApi(url, init);
  } catch (error) {
    console.error("Browser demo request failed:", error);
    return errorResponse(error instanceof Error ? error.message : "تعذر تنفيذ العملية التجريبية.", 500);
  }
};

const demoNote = document.querySelector("#demo-login-note");
demoNote.textContent = `بيانات العرض فقط — البريد: ${demoEmail} — كلمة المرور: ${demoPassword}`;
demoNote.hidden = false;
document.querySelector(".login-intro").textContent = "سجّل الدخول إلى نسخة تجريبية ببيانات خيالية فقط.";
document.querySelector(".login-footnote").textContent = "هذا الدخول شكلي للتجربة ولا يحمي أي بيانات.";
document.querySelector("#login-email").value = demoEmail;
document.querySelector("#login-password").value = demoPassword;
document.querySelector("#member-national-id").disabled = true;
document.querySelector("#national-id-hint").textContent = "إدخال الرقم القومي معطل في العرض التجريبي.";
document.querySelector("#demo-mode-banner").hidden = false;
document.querySelector("#privacy-note").textContent = "وضع تجريبي: البيانات خيالية ومحفوظة محليًا في هذا المتصفح فقط.";
document.querySelector("#solidarity-event-form > p.muted").textContent =
  "في العرض التجريبي، لا يُرفع محتوى الملف ولا يُحفظ؛ يُسجل وجود مرفق تجريبي فقط. استخدم بيانات خيالية.";
document.querySelector("#reset-demo-button").addEventListener("click", () => {
  if (!window.confirm("إعادة بيانات العرض إلى العينات الأصلية؟ ستُحذف تغييرات هذا العرض من هذا المتصفح فقط.")) return;
  localStorage.removeItem(demoStoreKey);
  sessionStorage.removeItem(demoSessionKey);
  window.location.reload();
});

const demoAppScript = document.createElement("script");
demoAppScript.src = "app.js";
document.head.append(demoAppScript);
