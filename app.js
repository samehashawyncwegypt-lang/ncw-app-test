"use strict";

const state = {
  csrfToken: "",
  user: null,
  searchTimer: null,
  searchSequence: 0,
  page: 1,
  pageSize: 25,
  currentMember: null,
  editingMember: null,
  returnToProfile: false,
  currentSummary: null,
  currentTab: "members",
  financeSettings: null,
  importPreview: null,
  subscriptionMonth: "",
  solidarityEventId: null
};

const $ = (selector) => document.querySelector(selector);
const membersBody = $("#members-body");

function showNotice(message, isError = false) {
  const notice = $("#notice");
  notice.textContent = message;
  notice.classList.toggle("error", isError);
  notice.hidden = false;
  window.clearTimeout(showNotice.timeout);
  showNotice.timeout = window.setTimeout(() => { notice.hidden = true; }, 5000);
}

async function request(path, options = {}) {
  const method = (options.method || "GET").toUpperCase();
  const headers = new Headers(options.headers || {});
  if (!["GET", "HEAD", "OPTIONS"].includes(method)) {
    headers.set("X-CSRF-TOKEN", state.csrfToken);
  }
  if (options.body && !(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(path, {
    ...options,
    method,
    headers,
    credentials: "same-origin"
  });
  if (response.status === 401 && state.user) {
    state.user = null;
    showLogin();
    throw new Error("انتهت الجلسة. سجّل الدخول مرة أخرى.");
  }
  if (!response.ok) {
    let message = `تعذّر تنفيذ الطلب (${response.status}).`;
    if ((response.headers.get("content-type") || "").includes("application/json")) {
      const body = await response.json();
      if (body && typeof body.message === "string") message = body.message;
    }
    throw new Error(message);
  }
  if (response.status === 204) return null;
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) return response.json();
  return response;
}

async function refreshCsrfToken() {
  const response = await fetch("/api/antiforgery", { credentials: "same-origin", cache: "no-store" });
  if (!response.ok) throw new Error("تعذّر تهيئة حماية الجلسة.");
  const result = await response.json();
  if (!result.token) throw new Error("لم يستلم النظام رمز حماية صالحًا.");
  state.csrfToken = result.token;
}

function showLogin() {
  $("#login-screen").hidden = false;
  $("#app-shell").hidden = true;
  $("#login-email").focus();
}

function showApp(user) {
  state.user = user;
  const demoMode = window.FoundationDemoMode === true;
  $("#login-screen").hidden = true;
  $("#app-shell").hidden = false;
  $("#current-user").textContent = user.email;
  const isAdmin = user.role === "admin";
  const businessRole = user.businessRole || "staff";
  document.querySelectorAll(".admin-only").forEach((element) => { element.hidden = !isAdmin; });
  document.querySelectorAll(".finance-write-only").forEach((element) => {
    element.hidden = !isAdmin && businessRole !== "treasurer";
  });
  document.querySelectorAll(".board-write-only").forEach((element) => {
    element.hidden = !isAdmin && businessRole !== "board";
  });
  $("#distribution-form").hidden = !isAdmin && !["board", "treasurer"].includes(businessRole);
  $("#admin-actions").hidden = !isAdmin;
  $("#add-member-button").hidden = !isAdmin;
  $("#backup-button").hidden = !isAdmin || demoMode;
  document.querySelector('[data-tab="solidarity"]').hidden =
    !isAdmin && !["board", "treasurer"].includes(businessRole);
  document.querySelectorAll("#finance-settings-form input").forEach((element) => { element.disabled = !isAdmin; });
  $("#import-commit-button").disabled = true;
  $("#loan-request-date").value = localDateValue();
  $("#grant-request-date").value = localDateValue();
  $("#distribution-date").value = localDateValue();
  $("#decision-date").value = localDateValue();
  $("#solidarity-event-date").value = localDateValue();
  $("#subscription-month").value = defaultSubscriptionMonth();
  loadMembers();
}

function formatNumber(value) {
  return Number(value || 0).toLocaleString("ar-EG");
}

function formatMoney(value) {
  return `${Number(value || 0).toLocaleString("ar-EG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ج.م`;
}

function display(value) {
  return value === null || value === undefined || value === "" ? "غير مسجل" : String(value);
}

function createTextCell(value, className = "") {
  const cell = document.createElement("td");
  const text = document.createElement("span");
  text.textContent = display(value);
  if (className) text.className = className;
  if (value === null || value === undefined || value === "") text.classList.add("missing-value");
  cell.append(text);
  return cell;
}

function createButton(label, className, handler, ariaLabel) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  button.textContent = label;
  if (ariaLabel) button.setAttribute("aria-label", ariaLabel);
  button.addEventListener("click", handler);
  return button;
}

function membershipBadge(type) {
  const cell = document.createElement("td");
  const badge = document.createElement("span");
  const className = type === "عامل" ? "badge-worker" : type === "منتسب" ? "badge-associate" : "badge-other";
  badge.className = `badge ${className}`;
  badge.textContent = display(type);
  cell.append(badge);
  return cell;
}

function paymentStatusCell(status) {
  const cell = document.createElement("td");
  const label = document.createElement("span");
  label.className = status === "منتظم" ? "status-regular" : status === "متأخر" ? "status-late" : "status-unrecorded";
  label.textContent = display(status);
  cell.append(label);
  return cell;
}

function createMemberRow(member) {
  const row = document.createElement("tr");
  const nameCell = document.createElement("td");
  const name = document.createElement("span");
  name.className = "member-name";
  name.textContent = member.name;
  const memberNumber = document.createElement("span");
  memberNumber.className = "member-id";
  memberNumber.textContent = `رقم العضوية: ${member.id}`;
  nameCell.append(name, memberNumber);
  row.append(nameCell);

  const id = member.hasNationalId ? `**** **** **** ${member.nationalIdLast4}` : "";
  const nationalIdCell = createTextCell(id, "national-id");
  nationalIdCell.setAttribute("dir", "ltr");
  row.append(nationalIdCell, membershipBadge(member.membershipType));

  const jobCell = document.createElement("td");
  const job = document.createElement("span");
  job.textContent = display(member.job);
  if (!member.job) job.className = "missing-value";
  const source = document.createElement("small");
  source.className = "member-id";
  source.textContent = display(member.source);
  jobCell.append(job, source);
  row.append(jobCell, paymentStatusCell(member.paymentStatus));

  const actions = document.createElement("td");
  const actionGroup = document.createElement("div");
  actionGroup.className = "row-actions";
  actionGroup.append(
    createButton("الملف", "small-action", () => openProfile(member), `عرض ملف ${member.name}`),
    createButton("سداد", "small-action", () => openPaymentForm(member), `تسجيل دفعة للعضو ${member.name}`)
  );
  if (state.user.role === "admin") {
    actionGroup.append(createButton("تعديل", "small-action", () => openMemberForm(member), `تعديل بيانات ${member.name}`));
  }
  actions.append(actionGroup);
  row.append(actions);
  return row;
}

function getSearchRequest(page = state.page) {
  return {
    query: $("#search-input").value.trim(),
    searchMode: "all",
    membershipType: $("#membership-filter").value || null,
    source: $("#source-filter").value || null,
    paymentStatus: $("#payment-filter").value || null,
    ageCategory: $("#age-filter").value || null,
    sortBy: $("#sort-filter").value,
    page,
    pageSize: state.pageSize
  };
}

async function loadMembers() {
  const sequence = ++state.searchSequence;
  try {
    const data = await request("/api/members/search", {
      method: "POST",
      body: JSON.stringify(getSearchRequest())
    });
    if (sequence !== state.searchSequence) return;
    state.currentSummary = data.summary;
    renderSummary(data.summary);
    membersBody.replaceChildren(...data.members.map(createMemberRow));
    $("#results-summary").textContent = `عرض ${formatNumber(data.total)} عضو`;
    $("#page-summary").textContent = data.total
      ? `النتائج ${formatNumber((data.page - 1) * data.pageSize + 1)}–${formatNumber(Math.min(data.page * data.pageSize, data.total))}`
      : "لا توجد نتائج";
    $("#page-number").textContent = `صفحة ${formatNumber(data.page)} من ${formatNumber(data.pageCount)}`;
    $("#previous-page").disabled = data.page <= 1;
    $("#next-page").disabled = data.page >= data.pageCount;
    $("#pagination").hidden = data.total === 0;
    $("#table-container").hidden = data.total === 0;
    $("#empty-state").hidden = data.total !== 0;
    $("#load-error").hidden = true;
    if (state.currentTab === "dashboard") renderDashboard(data.summary);
  } catch (error) {
    if (sequence !== state.searchSequence) return;
    console.error("Failed to load members:", error);
    $("#table-container").hidden = true;
    $("#pagination").hidden = true;
    $("#empty-state").hidden = true;
    $("#load-error").hidden = false;
    $("#load-error").textContent = error.message;
  }
}

function renderSummary(summary) {
  $("#total-count").textContent = formatNumber(summary.total);
  $("#worker-count").textContent = formatNumber(summary.workers);
  $("#associate-count").textContent = formatNumber(summary.associates);
  $("#unrecorded-count").textContent = formatNumber(summary.unrecordedPaymentStatus);
  const importPanel = $("#import-panel");
  if (importPanel) importPanel.hidden = window.FoundationDemoMode === true || state.user.role !== "admin";
}

function renderDashboard(summary) {
  $("#dash-total").textContent = formatNumber(summary.total);
  $("#dash-missing-id").textContent = formatNumber(summary.missingNationalIds);
  $("#dash-missing-birth").textContent = formatNumber(summary.missingBirthDates);
  $("#dash-unrecorded").textContent = formatNumber(summary.unrecordedPaymentStatus);
  $("#dash-payment-count").textContent = formatNumber(summary.paymentTotals.count);
  $("#dash-payment-total").textContent = formatMoney(summary.paymentTotals.amount);
}

function setTab(tab) {
  state.currentTab = tab;
  document.querySelectorAll(".tab-button").forEach((button) => {
    button.classList.toggle("active", button.dataset.tab === tab);
  });
  document.querySelectorAll(".tab-panel").forEach((panel) => {
    panel.hidden = panel.id !== `${tab}-panel`;
  });
  const titles = {
    members: "سجل الأعضاء",
    dashboard: "لوحة المؤشرات",
    finance: "الموقف المالي",
    subscriptions: "الاشتراكات الشهرية",
    solidarity: "مستحقات التكافل",
    loans: "القروض الحسنة",
    grants: "الإعانات الاجتماعية",
    distributions: "التوزيعات",
    retirement: "المعاشات والتوقعات",
    reminders: "تذكيرات التحصيل",
    decisions: "قرارات المجلس",
    documents: "اللوائح والوثائق",
    administration: "إدارة النظام"
  };
  $("#page-title").textContent = titles[tab] || "إدارة الجمعية";
  if (tab === "dashboard" && state.currentSummary) renderDashboard(state.currentSummary);
  if (tab === "administration") loadAdministration();
  if (tab === "finance") loadFinance();
  if (tab === "subscriptions") loadSubscriptions();
  if (tab === "solidarity") loadSolidarityEvents();
  if (tab === "loans") loadLoans();
  if (tab === "grants") loadGrants();
  if (tab === "distributions") loadDistributions();
  if (tab === "retirement") loadRetirement();
  if (tab === "reminders") loadReminders();
  if (tab === "decisions") loadDecisions();
}

async function loadAdministration() {
  try {
    const [users, audit, archived] = await Promise.all([
      request("/api/admin/users"),
      request("/api/admin/audit"),
      request("/api/admin/archived-members")
    ]);
    $("#users-body").replaceChildren(...users.map((user) => {
      const row = document.createElement("tr");
      const businessRoleLabels = {
        board: "مجلس الإدارة",
        treasurer: "أمين الصندوق",
        staff: "موظف"
      };
      row.append(
        createTextCell(user.email),
        createTextCell(user.role === "admin" ? "مسؤول النظام" : (businessRoleLabels[user.businessRole] || "موظف"))
      );
      const status = document.createElement("td");
      status.textContent = user.isActive ? "نشط" : "موقوف";
      const actionCell = document.createElement("td");
      if (user.role !== "admin") {
        const button = createButton(
          user.isActive ? "إيقاف" : "تفعيل",
          "small-action danger",
          () => setUserActive(user.id, !user.isActive),
          `${user.isActive ? "إيقاف" : "تفعيل"} حساب ${user.email}`
        );
        actionCell.append(button);
      } else {
        actionCell.textContent = "—";
      }
      row.append(status, actionCell);
      return row;
    }));
    $("#audit-body").replaceChildren(...audit.map((entry) => {
      const row = document.createElement("tr");
      row.append(createTextCell(entry.actor), createTextCell(entry.action), createTextCell(`${entry.entityType}: ${entry.entityId}`), createTextCell(formatDateTime(entry.createdAt)));
      return row;
    }));
    $("#archived-body").replaceChildren(...archived.map((member) => {
      const row = document.createElement("tr");
      row.append(
        createTextCell(member.id),
        createTextCell(member.name),
        createTextCell(member.membershipType),
        createTextCell(member.job)
      );
      const actions = document.createElement("td");
      actions.append(createButton(
        "استعادة",
        "small-action",
        () => restoreMember(member),
        `استعادة سجل ${member.name}`
      ));
      row.append(actions);
      return row;
    }));
  } catch (error) {
    showNotice(error.message, true);
  }
}

function formatDateTime(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? display(value) : date.toLocaleString("ar-EG");
}

async function openProfile(member) {
  state.currentMember = member;
  $("#member-dialog-name").textContent = member.name;
  const fields = [
    ["رقم العضوية", member.id],
    ["الرقم القومي", member.hasNationalId ? `**** **** **** ${member.nationalIdLast4}` : ""],
    ["نوع العضوية", member.membershipType],
    ["تاريخ الاشتراك", member.subscriptionDate],
    ["تاريخ الميلاد", member.birthDate],
    ["العمر المحسوب من تاريخ الميلاد", member.age === null ? "" : `${member.age} سنة`],
    ["الوظيفة", member.job],
    ["المصدر", member.source],
    ["الإدارة / القسم", member.department],
    ["المؤهل الدراسي", member.qualification],
    ["التصنيف التعاقدي", member.contractTag],
    ["تاريخ التعيين الفعلي", member.actualAppointmentDate],
    ["بداية الاستعانة", member.assistanceStartDate],
    ["تاريخ الخروج على المعاش", member.customRetirementDate],
    ["مصدر تاريخ المعاش", member.retirementSourceOverride],
    ["السنة المالية للخروج", member.retirementFiscalYearOverride],
    ["سن التقاعد المرجعي", member.retirementAgeOverride],
    ["طريقة السداد", member.paymentMethod],
    ["يوم الاستحقاق", member.paymentDueDay],
    ["حالة السداد المسجلة", member.paymentStatus],
    ["ملاحظات", member.notes]
  ];
  const fragment = document.createDocumentFragment();
  fields.forEach(([label, value]) => {
    const item = document.createElement("div");
    item.className = "detail-item";
    const term = document.createElement("dt");
    term.textContent = label;
    const description = document.createElement("dd");
    description.textContent = display(value);
    item.append(term, description);
    fragment.append(item);
  });
  $("#member-details").replaceChildren(fragment);
  $("#profile-edit").hidden = state.user.role !== "admin";
  $("#profile-archive").hidden = state.user.role !== "admin";
  $("#profile-add-payment").hidden = false;
  try {
    const payments = await request(`/api/members/${member.id}/payments`);
    renderPayments(payments);
    $("#member-dialog").showModal();
  } catch (error) {
    showNotice(error.message, true);
  }
}

function renderPayments(payments) {
  const list = $("#payments-list");
  if (payments.length === 0) {
    const empty = document.createElement("p");
    empty.className = "muted";
    empty.textContent = "لا توجد دفعات مسجلة.";
    list.replaceChildren(empty);
    return;
  }
  list.replaceChildren(...payments.map((payment) => {
    const row = document.createElement("div");
    row.className = "payment-row";
    const detail = document.createElement("div");
    const method = document.createElement("strong");
    method.textContent = payment.method;
    const meta = document.createElement("small");
    meta.textContent = `${payment.paymentDate} • ${payment.createdBy}${payment.reference ? ` • إيصال ${payment.reference}` : ""}`;
    detail.append(method, meta);
    const amount = document.createElement("strong");
    amount.textContent = formatMoney(payment.amount);
    row.append(detail, amount);
    return row;
  }));
}

function openMemberForm(member = null) {
  if (state.user.role !== "admin") return;
  state.editingMember = member;
  $("#member-form").reset();
  $("#member-form-id").value = member ? String(member.id) : "";
  $("#member-form-title").textContent = member ? "تعديل بيانات العضو" : "إضافة عضو";
  $("#member-form-error").hidden = true;
  $("#member-name").value = member?.name || "";
  $("#member-national-id").value = "";
  $("#member-national-id").placeholder = member?.hasNationalId
    ? `مسجل وينتهي بـ ${member.nationalIdLast4} — اتركه فارغًا للاحتفاظ به`
    : "14 رقمًا، اختياري";
  $("#member-type").value = member?.membershipType || "";
  $("#member-subscription-date").value = member?.subscriptionDate || "";
  $("#member-birth-date").value = member?.birthDate || "";
  $("#member-job").value = member?.job || "";
  $("#member-source").value = member?.source || "";
  $("#member-department").value = member?.department || "";
  $("#member-qualification").value = member?.qualification || "";
  $("#member-contract-tag").value = member?.contractTag || "";
  $("#member-appointment-date").value = member?.actualAppointmentDate || "";
  $("#member-assistance-date").value = member?.assistanceStartDate || "";
  $("#member-retirement-date").value = member?.customRetirementDate || "";
  $("#member-retirement-source").value = member?.retirementSourceOverride || "";
  $("#member-retirement-fiscal-year").value = member?.retirementFiscalYearOverride || "";
  $("#member-retirement-age").value = member?.retirementAgeOverride || "";
  $("#member-payment-status").value = member?.paymentStatus === "غير مسجل" ? "" : (member?.paymentStatus || "");
  $("#member-payment-method").value = member?.paymentMethod || "خصم من الراتب";
  $("#member-payment-due-day").value = member?.paymentDueDay || 1;
  $("#member-notes").value = member?.notes || "";
  if (member?.hasNationalId) {
    $("#national-id-hint").textContent = "الرقم مخفي؛ أدخل رقمًا جديدًا فقط إذا أردت تغييره.";
  } else {
    $("#national-id-hint").textContent = "لا يظهر الرقم كاملًا في النظام.";
  }
  $("#member-form-dialog").showModal();
}

function openPaymentForm(member) {
  state.returnToProfile = $("#member-dialog").open;
  if (state.returnToProfile) $("#member-dialog").close();
  state.currentMember = member;
  $("#payment-form").reset();
  $("#payment-error").hidden = true;
  $("#payment-member-id").value = String(member.id);
  $("#payment-member-name").textContent = member.name;
  $("#payment-date").value = new Date().toISOString().slice(0, 10);
  $("#payment-dialog").showModal();
}

async function saveMember(event) {
  event.preventDefault();
  const idValue = $("#member-form-id").value;
  const nationalIdInput = $("#member-national-id").value.trim();
  const body = {
    name: $("#member-name").value.trim(),
    nationalId: nationalIdInput || null,
    membershipType: $("#member-type").value,
    subscriptionDate: $("#member-subscription-date").value || null,
    birthDate: $("#member-birth-date").value || null,
    job: $("#member-job").value.trim(),
    source: $("#member-source").value.trim(),
    paymentStatus: $("#member-payment-status").value,
    notes: $("#member-notes").value.trim(),
    department: $("#member-department").value.trim(),
    qualification: $("#member-qualification").value.trim(),
    contractTag: $("#member-contract-tag").value.trim(),
    actualAppointmentDate: $("#member-appointment-date").value || null,
    assistanceStartDate: $("#member-assistance-date").value || null,
    customRetirementDate: $("#member-retirement-date").value || null,
    retirementSourceOverride: $("#member-retirement-source").value.trim(),
    retirementFiscalYearOverride: $("#member-retirement-fiscal-year").value.trim(),
    retirementAgeOverride: $("#member-retirement-age").value ? Number($("#member-retirement-age").value) : null,
    paymentMethod: $("#member-payment-method").value,
    paymentDueDay: Number($("#member-payment-due-day").value)
  };
  try {
    await request(idValue ? `/api/members/${idValue}` : "/api/members", {
      method: idValue ? "PUT" : "POST",
      body: JSON.stringify(body)
    });
    $("#member-form-dialog").close();
    showNotice(idValue ? "تم تحديث بيانات العضو." : "تمت إضافة العضو.");
    state.page = 1;
    await loadMembers();
    if (idValue && state.currentMember) {
      const updated = (await request("/api/members/search", {
        method: "POST",
        body: JSON.stringify({ ...getSearchRequest(1), query: state.currentMember.name, pageSize: 100 })
      })).members.find((item) => item.id === Number(idValue));
      if (updated) openProfile(updated);
    }
  } catch (error) {
    $("#member-form-error").textContent = error.message;
    $("#member-form-error").hidden = false;
  }
}

async function savePayment(event) {
  event.preventDefault();
  const memberId = $("#payment-member-id").value;
  const body = {
    amount: Number($("#payment-amount").value),
    paymentDate: $("#payment-date").value,
    method: $("#payment-method").value.trim(),
    reference: $("#payment-reference").value.trim() || null,
    notes: $("#payment-notes").value.trim() || null
  };
  try {
    await request(`/api/members/${memberId}/payments`, {
      method: "POST",
      body: JSON.stringify(body)
    });
    $("#payment-dialog").close();
    showNotice("تم تسجيل الدفعة.");
    await loadMembers();
    if (state.returnToProfile && state.currentMember?.id === Number(memberId)) {
      state.returnToProfile = false;
      await openProfile(state.currentMember);
    }
  } catch (error) {
    $("#payment-error").textContent = error.message;
    $("#payment-error").hidden = false;
  }
}

async function archiveMember() {
  const member = state.currentMember;
  if (!member || !window.confirm(`هل تريد أرشفة سجل ${member.name}؟ لن يُحذف سجل الدفعات.`)) return;
  try {
    await request(`/api/members/${member.id}/archive`, { method: "POST" });
    $("#member-dialog").close();
    showNotice("تمت أرشفة العضو مع الاحتفاظ بسجل الدفعات.");
    await loadMembers();
  } catch (error) {
    showNotice(error.message, true);
  }
}

async function restoreMember(member) {
  try {
    await request(`/api/members/${member.id}/restore`, { method: "POST" });
    showNotice("تمت استعادة سجل العضو.");
    await Promise.all([loadAdministration(), loadMembers()]);
  } catch (error) {
    showNotice(error.message, true);
  }
}

async function setUserActive(id, active) {
  try {
    await request(`/api/admin/users/${id}/active`, {
      method: "PUT",
      body: JSON.stringify({ active })
    });
    showNotice(active ? "تم تفعيل الحساب." : "تم إيقاف الحساب.");
    await loadAdministration();
  } catch (error) {
    showNotice(error.message, true);
  }
}

async function createStaff(event) {
  event.preventDefault();
  $("#staff-error").hidden = true;
  try {
    await request("/api/admin/users", {
      method: "POST",
      body: JSON.stringify({
        email: $("#staff-email").value.trim(),
        password: $("#staff-password").value,
        businessRole: $("#staff-business-role").value
      })
    });
    $("#staff-dialog").close();
    $("#staff-form").reset();
    showNotice("تم إنشاء الحساب بالصلاحية المحددة.");
    await loadAdministration();
  } catch (error) {
    $("#staff-error").textContent = error.message;
    $("#staff-error").hidden = false;
  }
}

async function importMembers() {
  const file = $("#import-file").files[0];
  if (!file) {
    showNotice("اختر ملف CSV أو XLSX أولًا.", true);
    return;
  }
  if (file.size > 5_000_000) {
    showNotice("حجم الملف يتجاوز 5 ميجابايت.", true);
    return;
  }
  const form = new FormData();
  form.append("file", file);
  form.append("importJoinDates", String($("#import-join-dates").checked));
  $("#import-button").disabled = true;
  $("#import-preview").textContent = "جارٍ قراءة الملف ومقارنة السجلات…";
  $("#import-commit-button").disabled = true;
  try {
    const preview = await request("/api/admin/import/preview", { method: "POST", body: form });
    state.importPreview = {
      fingerprint: preview.fingerprint,
      importJoinDates: $("#import-join-dates").checked
    };
    const summary = document.createElement("p");
    summary.textContent = `الصفوف: ${formatNumber(preview.totalRows)} — صالح: ${formatNumber(preview.acceptedRows)} — إضافة جديدة: ${formatNumber(preview.newMembers)} — تحديث: ${formatNumber(preview.updatedMembers)} — مرفوض: ${formatNumber(preview.rejectedRows)}.`;
    const types = document.createElement("p");
    types.textContent = `عامل: ${formatNumber(preview.workers)} — منتسب: ${formatNumber(preview.associates)} — اشتراك فقط: ${formatNumber(preview.subscriptionOnly)} — اختلاف تاريخ الميلاد عن الرقم القومي: ${formatNumber(preview.dateMismatches)} — قيم مصدر إضافية أُضيفت للملاحظات للمراجعة: ${formatNumber(preview.sourceWarnings)}.`;
    const result = document.createDocumentFragment();
    result.append(summary, types);
    if (preview.rejections.length) {
      const heading = document.createElement("strong");
      heading.textContent = "أمثلة للأخطاء (حتى 100 صف):";
      const list = document.createElement("ul");
      preview.rejections.forEach((rejection) => {
        const item = document.createElement("li");
        item.textContent = `صف ${formatNumber(rejection.rowNumber)}: ${rejection.reason}`;
        list.append(item);
      });
      result.append(heading, list);
    }
    $("#import-preview").replaceChildren(result);
    $("#import-commit-button").disabled = preview.acceptedRows === 0;
    showNotice("اكتملت المعاينة. راجع الأعداد والأخطاء قبل تأكيد الدمج.");
  } catch (error) {
    state.importPreview = null;
    $("#import-preview").textContent = error.message;
    showNotice(error.message, true);
  } finally {
    $("#import-button").disabled = false;
  }
}

async function commitImportMembers() {
  const file = $("#import-file").files[0];
  if (!file || !state.importPreview) {
    showNotice("أنشئ معاينة جديدة قبل تأكيد الدمج.", true);
    return;
  }
  if (state.importPreview.importJoinDates !== $("#import-join-dates").checked) {
    state.importPreview = null;
    $("#import-commit-button").disabled = true;
    showNotice("تغير خيار تواريخ الانضمام؛ أعد المعاينة.", true);
    return;
  }
  if (!window.confirm("سيتم دمج الصفوف الصالحة فقط. ستُحدّث السجلات المطابقة بالرقم القومي وتُضاف السجلات الجديدة، دون حذف أي عضو. هل تريد المتابعة؟")) return;
  const form = new FormData();
  form.append("file", file);
  form.append("importJoinDates", String(state.importPreview.importJoinDates));
  form.append("fingerprint", state.importPreview.fingerprint);
  $("#import-commit-button").disabled = true;
  $("#import-preview").textContent = "جارٍ حفظ الدمج…";
  try {
    const result = await request("/api/admin/import/commit", { method: "POST", body: form });
    state.importPreview = null;
    $("#import-file").value = "";
    $("#import-preview").textContent = "";
    showNotice(`اكتمل الدمج: ${formatNumber(result.added)} إضافة، ${formatNumber(result.updated)} تحديث، ${formatNumber(result.rejected)} صف مرفوض.`);
    await loadMembers();
    await loadAdministration();
  } catch (error) {
    $("#import-preview").textContent = error.message;
    showNotice(error.message, true);
    $("#import-commit-button").disabled = false;
  }
}

function currentBusinessRole() {
  return state.user?.role === "admin" ? "admin" : (state.user?.businessRole || "staff");
}

function canManageBoard() {
  return ["admin", "board"].includes(currentBusinessRole());
}

function canManageFinance() {
  return ["admin", "treasurer"].includes(currentBusinessRole());
}

function localDateValue() {
  const date = new Date();
  const offset = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 10);
}

async function loadFinance() {
  try {
    const data = await request("/api/finance/settings");
    const settings = data.settings;
    state.financeSettings = settings;
    $("#finance-expected").textContent = formatMoney(data.expectedMonthlyCollection);
    $("#fund-subscriptions").textContent = formatMoney(data.subscriptionFund);
    $("#fund-solidarity").textContent = formatMoney(data.solidarityFund);
    $("#fund-emergency").textContent = formatMoney(data.emergencyFund);
    $("#fund-fellowship").textContent = formatMoney(data.fellowshipFund);
    $("#finance-member-count").textContent = formatNumber(data.memberCount);
    $("#finance-type-counts").textContent = `${formatNumber(data.activeWorkers)} / ${formatNumber(data.associates)}`;
    $("#finance-bank-share").textContent = formatMoney(data.bankShare);
    $("#finance-projects-share").textContent = formatMoney(data.projectsShare);
    $("#finance-liquidity-share").textContent = formatMoney(data.liquidityShare);
    $("#finance-verification-note").textContent = settings.financialRulesVerified
      ? "تم اعتماد القيم المالية. يظل إنشاء الاشتراكات الشهرية يدويًا وبصلاحية أمين الصندوق أو المسؤول."
      : "الإعدادات المالية مستوردة وغير معتمدة بعد. راجعها مع مجلس الإدارة؛ لن يسمح النظام بإنشاء الاشتراكات الشهرية حتى تأكيدها.";
    $("#setting-active-subscription").value = settings.activeSubscriptionFee;
    $("#setting-active-emergency").value = settings.activeEmergencyFee;
    $("#setting-active-fellowship").value = settings.activeFellowshipFee;
    $("#setting-associate-fee").value = settings.associateCurrentFee;
    $("#setting-social-budget").value = settings.socialGrantsBudget;
    $("#setting-rules-verified").checked = settings.financialRulesVerified;
    const budgetRows = (settings.effectiveBudgetItems || []).map((item) => {
      const row = document.createElement("tr");
      row.append(
        createTextCell(item.title),
        createTextCell(item.category),
        createTextCell(formatMoney(item.amount)),
        createTextCell(item.isRecoverableLoan ? "نعم" : "لا")
      );
      return row;
    });
    $("#budget-body").replaceChildren(...budgetRows);
    $("#finance-settings-form button[type='submit']").hidden = state.user.role !== "admin";
    if (canManageBoard() || canManageFinance()) await loadSolidarityEvents();
  } catch (error) {
    showNotice(error.message, true);
  }
}

async function saveFinanceSettings(event) {
  event.preventDefault();
  if (!state.financeSettings || state.user.role !== "admin") return;
  const settings = {
    ...state.financeSettings,
    activeSubscriptionFee: Number($("#setting-active-subscription").value),
    activeEmergencyFee: Number($("#setting-active-emergency").value),
    activeFellowshipFee: Number($("#setting-active-fellowship").value),
    associateCurrentFee: Number($("#setting-associate-fee").value),
    socialGrantsBudget: Number($("#setting-social-budget").value),
    financialRulesVerified: $("#setting-rules-verified").checked
  };
  if (Array.isArray(settings.customBudgetItems) && settings.customBudgetItems.length) {
    const grantsItem = settings.customBudgetItems.find((item) => item.id === "bi_grants");
    if (grantsItem) grantsItem.amount = settings.socialGrantsBudget;
  }
  try {
    await request("/api/finance/settings", {
      method: "PUT",
      body: JSON.stringify({ settings })
    });
    showNotice("تم حفظ إعدادات الجمعية.");
    await loadFinance();
  } catch (error) {
    showNotice(error.message, true);
  }
}

function defaultSubscriptionMonth() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

async function loadSubscriptions() {
  const month = $("#subscription-month").value || defaultSubscriptionMonth();
  $("#subscription-month").value = month;
  state.subscriptionMonth = month;
  try {
    const records = await request(`/api/finance/subscriptions/${encodeURIComponent(month)}`);
    const rows = records.map((record) => {
      const row = document.createElement("tr");
      row.append(
        createTextCell(record.memberName),
        createTextCell(formatMoney(record.subscriptionAmount)),
        createTextCell(formatMoney(record.solidarityAmount)),
        createTextCell(formatMoney(record.emergencyAmount)),
        createTextCell(formatMoney(record.fellowshipAmount)),
        createTextCell(formatMoney(record.totalAmount)),
        createTextCell(record.isPaid ? `مسدد ${record.paidDate || ""}` : "غير مسدد")
      );
      const actions = document.createElement("td");
      if (!record.isPaid && canManageFinance()) {
        actions.append(createButton("تسجيل التحصيل", "small-action", () => openSubscriptionPayment(record)));
      } else {
        actions.textContent = record.isPaid ? (record.receiptNumber ? `إيصال ${record.receiptNumber}` : "—") : "—";
      }
      row.append(actions);
      return row;
    });
    $("#subscriptions-body").replaceChildren(...rows);
    $("#subscriptions-summary").textContent = `الشهر ${month}: ${formatNumber(records.length)} مستحق، ${formatNumber(records.filter((record) => record.isPaid).length)} مسدد.`;
  } catch (error) {
    showNotice(error.message, true);
  }
}

function openSubscriptionPayment(record) {
  $("#subscription-payment-form").reset();
  $("#subscription-payment-error").hidden = true;
  $("#subscription-payment-member-id").value = String(record.memberId);
  $("#subscription-payment-member").textContent = `${record.memberName} — ${record.monthKey}`;
  $("#paid-subscription").value = record.subscriptionAmount;
  $("#paid-solidarity").value = record.solidarityAmount;
  $("#paid-emergency").value = record.emergencyAmount;
  $("#paid-fellowship").value = record.fellowshipAmount;
  $("#paid-date").value = localDateValue();
  $("#subscription-payment-dialog").showModal();
}

async function saveSubscriptionPayment(event) {
  event.preventDefault();
  const memberId = $("#subscription-payment-member-id").value;
  const body = {
    subscriptionAmount: Number($("#paid-subscription").value),
    solidarityAmount: Number($("#paid-solidarity").value),
    emergencyAmount: Number($("#paid-emergency").value),
    fellowshipAmount: Number($("#paid-fellowship").value),
    paidDate: $("#paid-date").value,
    receiptNumber: $("#paid-receipt").value.trim()
  };
  try {
    await request(`/api/finance/subscriptions/${memberId}/${encodeURIComponent(state.subscriptionMonth)}/payment`, {
      method: "POST",
      body: JSON.stringify(body)
    });
    $("#subscription-payment-dialog").close();
    showNotice("تم تسجيل تحصيل الاشتراك.");
    await loadSubscriptions();
  } catch (error) {
    $("#subscription-payment-error").textContent = error.message;
    $("#subscription-payment-error").hidden = false;
  }
}

async function createMonthlySubscriptions() {
  const monthKey = $("#subscription-month").value;
  if (!monthKey) {
    showNotice("اختر شهرًا صحيحًا أولًا.", true);
    return;
  }
  if (!window.confirm(`إنشاء مستحقات ${monthKey} للأعضاء النشطين؟ ستُستخدم الرسوم المعتمدة، ولن تُكرر السجلات الموجودة.`)) return;
  try {
    const result = await request("/api/finance/subscriptions/collect", {
      method: "POST",
      body: JSON.stringify({ monthKey })
    });
    showNotice(`تم إنشاء ${formatNumber(result.created)} مستحقًا جديدًا.`);
    await loadSubscriptions();
  } catch (error) {
    showNotice(error.message, true);
  }
}

async function loadSolidarityEvents() {
  try {
    const events = await request("/api/finance/solidarity/events");
    const rows = events.map((item) => {
      const row = document.createElement("tr");
      row.append(
        createTextCell(item.eventType),
        createTextCell(`${item.affectedMemberName} (${item.affectedMemberId})`),
        createTextCell(item.eventDate)
      );
      const letterCell = document.createElement("td");
      if (window.FoundationDemoMode === true && (canManageBoard() || canManageFinance())) {
        letterCell.textContent = `${item.letterReference} — مرفق تجريبي غير محفوظ`;
      } else if (canManageBoard() || canManageFinance()) {
        letterCell.append(document.createTextNode(`${item.letterReference} `));
        const letterLink = document.createElement("a");
        letterLink.href = `/api/finance/solidarity/events/${item.id}/letter`;
        letterLink.target = "_blank";
        letterLink.rel = "noopener";
        letterLink.textContent = "عرض PDF";
        letterCell.append(letterLink);
      } else {
        letterCell.textContent = item.letterReference;
      }
      row.append(
        letterCell,
        createTextCell(formatNumber(item.chargeCount)),
        createTextCell(formatNumber(item.paidCount)),
        createTextCell(formatMoney(item.totalAmount)),
        createTextCell(formatMoney(item.collectedAmount))
      );
      const actions = document.createElement("td");
      if (canManageBoard() || canManageFinance()) {
        actions.append(createButton("تفاصيل الأعضاء", "small-action", () => loadSolidarityCharges(item)));
      } else {
        actions.textContent = "—";
      }
      row.append(actions);
      return row;
    });
    $("#solidarity-events-body").replaceChildren(...rows);
    $("#solidarity-events-summary").textContent = events.length
      ? `عدد الحالات: ${formatNumber(events.length)}. المبالغ غير المسددة لا تدخل في رصيد صندوق التكافل.`
      : "لا توجد حالات تكافل مسجلة.";
  } catch (error) {
    showNotice(error.message, true);
  }
}

async function createSolidarityEvent(event) {
  event.preventDefault();
  const formError = $("#solidarity-event-error");
  formError.hidden = true;
  const file = $("#solidarity-letter-file").files[0];
  if (!file) {
    formError.textContent = "ارفع خطاب مجلس الإدارة بصيغة PDF.";
    formError.hidden = false;
    return;
  }
  const form = new FormData();
  form.set("affectedMemberId", $("#solidarity-member-id").value);
  form.set("eventType", $("#solidarity-event-type").value);
  form.set("eventDate", $("#solidarity-event-date").value);
  form.set("letterReference", $("#solidarity-letter-reference").value.trim());
  form.set("letter", file);
  const submitButton = $("#solidarity-event-form button[type='submit']");
  submitButton.disabled = true;
  try {
    const result = await request("/api/finance/solidarity/events", { method: "POST", body: form });
    $("#solidarity-event-form").reset();
    $("#solidarity-event-date").value = localDateValue();
    showNotice(`تم إنشاء مستحقات التكافل للحالة رقم ${formatNumber(result.id)}. لم تُسجل كمحصلة بعد.`);
    await loadSolidarityEvents();
  } catch (error) {
    formError.textContent = error.message;
    formError.hidden = false;
  } finally {
    submitButton.disabled = false;
  }
}

async function loadSolidarityCharges(event, showDialog = true) {
  state.solidarityEventId = event.id;
  $("#solidarity-charges-title").textContent =
    `مستحقات ${event.eventType} — ${event.affectedMemberName}`;
  $("#solidarity-charge-payment-form").hidden = true;
  try {
    const charges = await request(`/api/finance/solidarity/events/${event.id}/charges`);
    const rows = charges.map((charge) => {
      const row = document.createElement("tr");
      row.append(
        createTextCell(`${charge.memberName} (${charge.memberId})`),
        createTextCell(formatMoney(charge.amount)),
        createTextCell(charge.isPaid ? "تم تأكيد الخصم" : "مستحق — بانتظار الخصم"),
        createTextCell(charge.paidDate || "—"),
        createTextCell(charge.receiptNumber || "—")
      );
      const actions = document.createElement("td");
      if (!charge.isPaid && canManageFinance()) {
        actions.append(createButton("تأكيد الخصم", "small-action", () => showSolidarityPaymentForm(charge)));
      } else {
        actions.textContent = "—";
      }
      row.append(actions);
      return row;
    });
    $("#solidarity-charges-body").replaceChildren(...rows);
    if (showDialog && !$("#solidarity-charges-dialog").open) {
      $("#solidarity-charges-dialog").showModal();
    }
  } catch (error) {
    showNotice(error.message, true);
  }
}

function showSolidarityPaymentForm(charge) {
  $("#solidarity-charge-payment-form").reset();
  $("#solidarity-charge-payment-form").hidden = false;
  $("#solidarity-charge-error").hidden = true;
  $("#solidarity-charge-id").value = String(charge.id);
  $("#solidarity-charge-member").textContent = `تأكيد خصم ${formatMoney(charge.amount)} من ${charge.memberName}`;
  $("#solidarity-charge-paid-date").value = localDateValue();
}

async function saveSolidarityChargePayment(event) {
  event.preventDefault();
  const chargeId = $("#solidarity-charge-id").value;
  try {
    await request(`/api/finance/solidarity/charges/${chargeId}/payment`, {
      method: "POST",
      body: JSON.stringify({
        paidDate: $("#solidarity-charge-paid-date").value,
        receiptNumber: $("#solidarity-charge-receipt").value.trim()
      })
    });
    showNotice("تم تأكيد خصم مستحق التكافل.");
    $("#solidarity-charge-payment-form").hidden = true;
    const events = await request("/api/finance/solidarity/events");
    const currentEvent = events.find((item) => item.id === state.solidarityEventId);
    if (currentEvent) await loadSolidarityCharges(currentEvent, false);
    await loadFinance();
  } catch (error) {
    $("#solidarity-charge-error").textContent = error.message;
    $("#solidarity-charge-error").hidden = false;
  }
}

async function saveLoan(event) {
  event.preventDefault();
  const body = {
    memberId: Number($("#loan-member-id").value),
    amount: Number($("#loan-amount").value),
    purpose: $("#loan-purpose").value.trim(),
    requestDate: $("#loan-request-date").value,
    monthsCount: Number($("#loan-months").value)
  };
  try {
    await request("/api/finance/loans", { method: "POST", body: JSON.stringify(body) });
    $("#loan-form").reset();
    $("#loan-request-date").value = localDateValue();
    $("#loan-months").value = 12;
    showNotice("تم تسجيل طلب القرض.");
    await loadLoans();
  } catch (error) {
    showNotice(error.message, true);
  }
}

async function loadLoans() {
  try {
    const loans = await request("/api/finance/loans");
    const rows = loans.map((loan) => {
      const row = document.createElement("tr");
      row.append(
        createTextCell(`${loan.memberName} (${loan.memberId})`),
        createTextCell(formatMoney(loan.amount)),
        createTextCell(loan.purpose),
        createTextCell(loan.requestDate),
        createTextCell(loan.status),
        createTextCell(formatMoney(loan.remainingAmount))
      );
      const actions = document.createElement("td");
      actions.append(createButton("الأقساط", "small-action", () => showLoanInstallments(loan)));
      if (loan.status === "قيد المراجعة" && canManageBoard()) {
        actions.append(
          createButton("اعتماد", "small-action", () => updateLoanStatus(loan, "معتمد وجارٍ السداد")),
          createButton("رفض", "small-action danger", () => updateLoanStatus(loan, "مرفوض"))
        );
      }
      if (loan.remainingAmount > 0 && ["معتمد وجارٍ السداد", "متأخر عن السداد"].includes(loan.status) && canManageFinance()) {
        actions.append(createButton("تحصيل القسط التالي", "small-action", () => payLoanInstallment(loan)));
      }
      row.append(actions);
      return row;
    });
    $("#loans-body").replaceChildren(...rows);
  } catch (error) {
    showNotice(error.message, true);
  }
}

async function updateLoanStatus(loan, status) {
  if (!window.confirm(`تأكيد ${status === "مرفوض" ? "رفض" : "اعتماد"} طلب القرض؟`)) return;
  try {
    await request(`/api/finance/loans/${loan.id}/status`, {
      method: "PUT",
      body: JSON.stringify({ status, approvalDate: status === "معتمد وجارٍ السداد" ? localDateValue() : null })
    });
    showNotice("تم تحديث حالة طلب القرض.");
    await loadLoans();
  } catch (error) {
    showNotice(error.message, true);
  }
}

async function showLoanInstallments(loan) {
  try {
    const installments = await request(`/api/finance/loans/${loan.id}/installments`);
    const body = $("#loan-installments-body");
    body.replaceChildren(...installments.map((installment) => {
      const row = document.createElement("tr");
      row.append(
        createTextCell(installment.installmentNumber),
        createTextCell(installment.dueDate),
        createTextCell(formatMoney(installment.amount)),
        createTextCell(installment.isPaid ? `مسدد ${installment.paidDate || ""}` : "غير مسدد")
      );
      return row;
    }));
    $("#loan-installments-title").textContent = `أقساط القرض — ${loan.memberName}`;
    $("#loan-installments").hidden = false;
    $("#loan-installments").scrollIntoView({ behavior: "smooth", block: "nearest" });
  } catch (error) {
    showNotice(error.message, true);
  }
}

async function payLoanInstallment(loan) {
  if (!window.confirm(`تسجيل تحصيل القسط التالي من قرض ${loan.memberName}؟`)) return;
  try {
    await request(`/api/finance/loans/${loan.id}/installments/next-payment`, {
      method: "POST",
      body: JSON.stringify({ paidDate: localDateValue() })
    });
    showNotice("تم تسجيل سداد القسط.");
    await loadLoans();
  } catch (error) {
    showNotice(error.message, true);
  }
}

async function saveGrant(event) {
  event.preventDefault();
  const body = {
    memberId: Number($("#grant-member-id").value),
    type: $("#grant-type").value,
    amount: Number($("#grant-amount").value),
    requestDate: $("#grant-request-date").value,
    documentsSummary: $("#grant-documents").value.trim()
  };
  try {
    await request("/api/finance/grants", { method: "POST", body: JSON.stringify(body) });
    $("#grant-form").reset();
    $("#grant-request-date").value = localDateValue();
    showNotice("تم تسجيل طلب الإعانة.");
    await loadGrants();
  } catch (error) {
    showNotice(error.message, true);
  }
}

async function loadGrants() {
  try {
    const grants = await request("/api/finance/grants");
    const rows = grants.map((grant) => {
      const row = document.createElement("tr");
      row.append(
        createTextCell(`${grant.memberName} (${grant.memberId})`),
        createTextCell(grant.type),
        createTextCell(formatMoney(grant.amount)),
        createTextCell(grant.requestDate),
        createTextCell(grant.documentsSummary),
        createTextCell(grant.status)
      );
      const actions = document.createElement("td");
      if (canManageBoard() || canManageFinance()) {
        const transitions = {
          "طلب جديد": [["مستندات مكتملة", "اكتمال المستندات"], ["مرفوض", "رفض"]],
          "مستندات مكتملة": [["معتمد من المجلس", "اعتماد المجلس"], ["مرفوض", "رفض"]],
          "معتمد من المجلس": [["تم الصرف", "تسجيل الصرف"]]
        };
        (transitions[grant.status] || []).forEach(([status, label]) => {
          if (status === "تم الصرف" && !canManageFinance()) return;
          if (status === "معتمد من المجلس" && !canManageBoard()) return;
          actions.append(createButton(label, "small-action", () => updateGrantStatus(grant, status)));
        });
      } else {
        actions.textContent = "—";
      }
      row.append(actions);
      return row;
    });
    $("#grants-body").replaceChildren(...rows);
  } catch (error) {
    showNotice(error.message, true);
  }
}

async function updateGrantStatus(grant, status) {
  if (!window.confirm(`تأكيد تغيير حالة الطلب إلى «${status}»؟`)) return;
  try {
    await request(`/api/finance/grants/${grant.id}/status`, {
      method: "PUT",
      body: JSON.stringify({ status, disbursedDate: status === "تم الصرف" ? localDateValue() : null })
    });
    showNotice("تم تحديث حالة الإعانة.");
    await loadGrants();
  } catch (error) {
    showNotice(error.message, true);
  }
}

async function saveDistribution(event) {
  event.preventDefault();
  const memberIds = $("#distribution-members").value
    .split(/[,\s،]+/)
    .filter(Boolean)
    .map(Number);
  if (memberIds.some((id) => !Number.isSafeInteger(id) || id < 1) ||
      new Set(memberIds).size !== memberIds.length) {
    showNotice("تحقق من أرقام العضوية؛ أدخل أرقامًا صحيحة وغير مكررة.", true);
    return;
  }
  const body = {
    type: $("#distribution-type").value,
    title: $("#distribution-title").value.trim(),
    seasonYear: $("#distribution-year").value.trim(),
    scheduledDate: $("#distribution-date").value,
    unitCost: Number($("#distribution-unit-cost").value),
    budgetAllocated: Number($("#distribution-budget").value),
    memberIds
  };
  try {
    await request("/api/finance/distributions", { method: "POST", body: JSON.stringify(body) });
    $("#distribution-form").reset();
    showNotice("تم حفظ حملة التوزيع.");
    await loadDistributions();
  } catch (error) {
    showNotice(error.message, true);
  }
}

async function loadDistributions() {
  try {
    const distributions = await request("/api/finance/distributions");
    const rows = distributions.map((distribution) => {
      const row = document.createElement("tr");
      row.append(
        createTextCell(`${distribution.title} — ${distribution.type}`),
        createTextCell(distribution.seasonYear),
        createTextCell(distribution.scheduledDate),
        createTextCell(formatNumber(distribution.recipientCount)),
        createTextCell(formatMoney(distribution.unitCost)),
        createTextCell(formatMoney(distribution.budgetAllocated))
      );
      const actions = document.createElement("td");
      if (canManageBoard()) {
        actions.append(createButton("حذف", "small-action danger", () => deleteDistribution(distribution)));
      } else {
        actions.textContent = "—";
      }
      row.append(actions);
      return row;
    });
    $("#distributions-body").replaceChildren(...rows);
  } catch (error) {
    showNotice(error.message, true);
  }
}

async function deleteDistribution(distribution) {
  if (!window.confirm(`حذف حملة «${distribution.title}»؟`)) return;
  try {
    await request(`/api/finance/distributions/${distribution.id}`, { method: "DELETE" });
    showNotice("تم حذف الحملة.");
    await loadDistributions();
  } catch (error) {
    showNotice(error.message, true);
  }
}

async function loadRetirement() {
  try {
    const [report, projections] = await Promise.all([
      request("/api/finance/retirement"),
      request("/api/finance/actuarial-projection")
    ]);
    $("#retirement-body").replaceChildren(...report.map((member) => {
      const row = document.createElement("tr");
      const notes = [
        member.hasDateMismatch ? "تعارض تاريخ" : "",
        member.assumedJoinDate ? "تاريخ انضمام تقديري" : "",
        !member.isEligible ? "غير مؤهل وفق الإعداد الحالي" : "",
        member.isPressureYear ? "سنة ضغط" : ""
      ].filter(Boolean).join("، ");
      row.append(
        createTextCell(`${member.name} (${member.memberId})`),
        createTextCell(member.membershipType),
        createTextCell(member.retirementDate),
        createTextCell(member.fiscalYear),
        createTextCell(`${Number(member.membershipYears || 0).toFixed(1)} سنة`),
        createTextCell(member.benefitBracket),
        createTextCell(formatMoney(member.finalPayableAmount)),
        createTextCell(notes || "—")
      );
      return row;
    }));
    $("#projection-body").replaceChildren(...projections.map((projection) => {
      const row = document.createElement("tr");
      row.append(
        createTextCell(projection.fiscalYear),
        createTextCell(formatNumber(projection.retireesCount)),
        createTextCell(formatMoney(projection.rawTotalPayout)),
        createTextCell(formatMoney(projection.phasedTotalPayout)),
        createTextCell(formatMoney(projection.expectedAnnualContributions)),
        createTextCell(formatMoney(projection.netSurplusOrDeficit))
      );
      return row;
    }));
  } catch (error) {
    showNotice(error.message, true);
  }
}

async function loadReminders() {
  try {
    const reminders = await request("/api/finance/reminders");
    $("#reminders-body").replaceChildren(...reminders.map((reminder) => {
      const row = document.createElement("tr");
      row.append(
        createTextCell(`${reminder.name} (${reminder.memberId})`),
        createTextCell(reminder.dueDate),
        createTextCell(formatMoney(reminder.monthlyFee)),
        createTextCell(reminder.daysOffset),
        createTextCell(reminder.urgency),
        createTextCell(reminder.message)
      );
      return row;
    }));
  } catch (error) {
    showNotice(error.message, true);
  }
}

async function saveDecision(event) {
  event.preventDefault();
  const body = {
    meetingNumber: $("#decision-meeting").value.trim(),
    decisionDate: $("#decision-date").value,
    title: $("#decision-title").value.trim(),
    summary: $("#decision-summary").value.trim(),
    approvedBy: $("#decision-approved-by").value.trim(),
    isPinned: $("#decision-pinned").checked
  };
  try {
    await request("/api/finance/board-decisions", { method: "POST", body: JSON.stringify(body) });
    $("#decision-form").reset();
    showNotice("تم حفظ قرار المجلس.");
    await loadDecisions();
  } catch (error) {
    showNotice(error.message, true);
  }
}

async function loadDecisions() {
  try {
    const decisions = await request("/api/finance/board-decisions");
    const cards = decisions.map((decision) => {
      const card = document.createElement("article");
      card.className = "decision-card";
      const meta = document.createElement("div");
      meta.className = "decision-meta";
      meta.textContent = `اجتماع ${decision.meetingNumber} — ${decision.decisionDate}${decision.isPinned ? " — مثبت" : ""}`;
      const heading = document.createElement("h3");
      heading.textContent = decision.title;
      const summary = document.createElement("p");
      summary.textContent = decision.summary;
      const approved = document.createElement("small");
      approved.className = "decision-meta";
      approved.textContent = decision.approvedBy ? `اعتماد: ${decision.approvedBy}` : "";
      card.append(meta, heading, summary, approved);
      return card;
    });
    $("#decisions-list").replaceChildren(...cards);
    if (!cards.length) $("#decisions-list").textContent = "لا توجد قرارات مسجلة.";
  } catch (error) {
    showNotice(error.message, true);
  }
}

async function exportMembers() {
  try {
    const response = await request("/api/members/export", {
      method: "POST",
      body: JSON.stringify(getSearchRequest(1))
    });
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "foundation-members.csv";
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  } catch (error) {
    showNotice(error.message, true);
  }
}

async function downloadBackup() {
  try {
    const response = await request("/api/admin/backup", { method: "POST" });
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "foundation-backup.db";
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showNotice("تم تنزيل نسخة قاعدة البيانات. احفظها في مكان آمن؛ تحتوي أسماء ومعلومات شخصية.");
  } catch (error) {
    showNotice(error.message, true);
  }
}

async function changePassword(event) {
  event.preventDefault();
  $("#password-error").hidden = true;
  try {
    await request("/api/auth/change-password", {
      method: "POST",
      body: JSON.stringify({
        currentPassword: $("#current-password").value,
        newPassword: $("#new-password").value
      })
    });
    $("#password-dialog").close();
    $("#password-form").reset();
    showNotice("تم تغيير كلمة المرور.");
  } catch (error) {
    $("#password-error").textContent = error.message;
    $("#password-error").hidden = false;
  }
}

async function logout() {
  try {
    await request("/api/auth/logout", { method: "POST" });
    await refreshCsrfToken();
    state.user = null;
    showLogin();
  } catch (error) {
    showNotice(error.message, true);
  }
}

async function initialize() {
  if ("serviceWorker" in navigator && location.protocol !== "file:" && window.FoundationDemoMode !== true) {
    navigator.serviceWorker.register("/sw.js").catch((error) => {
      console.error("Service worker registration failed:", error);
    });
  }
  try {
    await refreshCsrfToken();
    const user = await request("/api/auth/me");
    if (user.authenticated) showApp(user);
    else showLogin();
  } catch (error) {
    if (error.message.includes("تهيئة") || error.message.includes("حماية")) {
      $("#login-error").textContent = error.message;
      $("#login-error").hidden = false;
    }
    showLogin();
  }
}

$("#login-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  $("#login-error").hidden = true;
  try {
    const user = await request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({
        email: $("#login-email").value.trim(),
        password: $("#login-password").value
      })
    });
    await refreshCsrfToken();
    $("#login-form").reset();
    showApp(user);
  } catch (error) {
    $("#login-error").textContent = error.message;
    $("#login-error").hidden = false;
  }
});

document.querySelectorAll(".tab-button").forEach((button) => {
  button.addEventListener("click", () => setTab(button.dataset.tab));
});
$("#logout-button").addEventListener("click", logout);
$("#search-input").addEventListener("input", () => {
  window.clearTimeout(state.searchTimer);
  state.page = 1;
  state.searchTimer = window.setTimeout(loadMembers, 250);
});
["membership-filter", "source-filter", "payment-filter", "age-filter", "sort-filter"].forEach((id) => {
  $(`#${id}`).addEventListener("change", () => { state.page = 1; loadMembers(); });
});
$("#page-size").addEventListener("change", (event) => {
  state.pageSize = Number(event.target.value);
  state.page = 1;
  loadMembers();
});
$("#previous-page").addEventListener("click", () => {
  state.page = Math.max(1, state.page - 1);
  loadMembers();
});
$("#next-page").addEventListener("click", () => {
  state.page += 1;
  loadMembers();
});
$("#clear-filters").addEventListener("click", () => {
  $("#search-input").value = "";
  $("#membership-filter").value = "";
  $("#source-filter").value = "";
  $("#payment-filter").value = "";
  $("#age-filter").value = "";
  $("#sort-filter").value = "name";
  state.page = 1;
  loadMembers();
});
$("#add-member-button").addEventListener("click", () => openMemberForm());
$("#member-form").addEventListener("submit", saveMember);
$("#payment-form").addEventListener("submit", savePayment);
$("#profile-add-payment").addEventListener("click", () => {
  if (state.currentMember) openPaymentForm(state.currentMember);
});
$("#profile-edit").addEventListener("click", () => {
  if (state.currentMember) {
    const member = state.currentMember;
    $("#member-dialog").close();
    openMemberForm(member);
  }
});
$("#profile-archive").addEventListener("click", archiveMember);
$("#export-button").addEventListener("click", exportMembers);
$("#backup-button").addEventListener("click", downloadBackup);
$("#add-staff-button").addEventListener("click", () => {
  $("#staff-form").reset();
  $("#staff-error").hidden = true;
  $("#staff-dialog").showModal();
});
$("#staff-form").addEventListener("submit", createStaff);
$("#change-password-button").addEventListener("click", () => {
  $("#password-form").reset();
  $("#password-error").hidden = true;
  $("#password-dialog").showModal();
});
$("#password-form").addEventListener("submit", changePassword);
$("#import-button").addEventListener("click", importMembers);
$("#import-commit-button").addEventListener("click", commitImportMembers);
["import-file", "import-join-dates"].forEach((id) => {
  $(`#${id}`).addEventListener("change", () => {
    state.importPreview = null;
    $("#import-preview").textContent = "";
    $("#import-commit-button").disabled = true;
  });
});
$("#finance-settings-form").addEventListener("submit", saveFinanceSettings);
$("#refresh-finance-button").addEventListener("click", loadFinance);
$("#subscription-month").addEventListener("change", loadSubscriptions);
$("#load-subscriptions-button").addEventListener("click", loadSubscriptions);
$("#create-subscriptions-button").addEventListener("click", createMonthlySubscriptions);
$("#subscription-payment-form").addEventListener("submit", saveSubscriptionPayment);
$("#solidarity-event-form").addEventListener("submit", createSolidarityEvent);
$("#refresh-solidarity-button").addEventListener("click", loadSolidarityEvents);
$("#solidarity-charge-payment-form").addEventListener("submit", saveSolidarityChargePayment);
$("#loan-form").addEventListener("submit", saveLoan);
$("#grant-form").addEventListener("submit", saveGrant);
$("#distribution-form").addEventListener("submit", saveDistribution);
$("#decision-form").addEventListener("submit", saveDecision);
$("#refresh-reminders-button").addEventListener("click", loadReminders);
document.querySelectorAll("[data-close]").forEach((button) => {
  button.addEventListener("click", () => $(`#${button.dataset.close}`).close());
});
document.querySelectorAll("dialog").forEach((dialog) => {
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
});
document.addEventListener("keydown", (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    $("#search-input").focus();
  }
});

initialize();
