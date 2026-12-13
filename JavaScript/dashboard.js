/* Student dashboard: loads the real data from the backend */
const user = requireLogin("student");

function setText(id, text) { document.getElementById(id).textContent = text; }

function daysAgo(iso) {
    const d = Math.round((new Date(new Date().toDateString()) - new Date(iso + "T00:00:00")) / 86400000);
    return d <= 0 ? "today" : d === 1 ? "1 day ago" : d + " days ago";
}

function makeEl(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
}

function progressBar(pct) {
    const bar = makeEl("div", "progress-bar");
    bar.setAttribute("role", "progressbar");
    bar.setAttribute("aria-valuenow", pct);
    bar.setAttribute("aria-valuemin", "0");
    bar.setAttribute("aria-valuemax", "100");
    const fill = makeEl("div", "progress-fill");
    fill.style.width = pct + "%";
    bar.appendChild(fill);
    return bar;
}

function showSkills(areas) {
    const box = document.getElementById("skills");
    box.querySelectorAll(".skill-item").forEach((n) => n.remove());
    areas.forEach((a) => {
        const item = makeEl("div", "skill-item");
        const head = makeEl("div", "skill-header");
        head.appendChild(makeEl("span", "", a.area + " (" + a.level + ")"));
        head.appendChild(makeEl("span", "", a.solved + " / " + a.total));
        item.appendChild(head);
        item.appendChild(progressBar(a.pct));
        box.appendChild(item);
    });
}

function showDeadlines(list) {
    const ul = document.getElementById("deadlineList");
    ul.innerHTML = "";
    if (!list.length) {
        ul.appendChild(makeEl("li", "deadline", "No pending deadlines. Great work!"));
        return;
    }
    list.forEach((d) => {
        const li = makeEl("li", "deadline");
        li.appendChild(makeEl("span", "", d.topic + ": " + d.total + " questions"));
        const text = d.left < 0 ? "Overdue by " + (-d.left) + (d.left === -1 ? " day" : " days")
                   : d.left === 0 ? "Due today"
                   : d.left + (d.left === 1 ? " day left" : " days left");
        li.appendChild(makeEl("span", "deadline-badge" + (d.left <= 3 ? " urgent" : ""), text));
        ul.appendChild(li);
    });
}

function showFeedback(list) {
    const box = document.getElementById("feedbackBox");
    box.querySelectorAll("p, small").forEach((n) => n.remove());
    if (!list.length) {
        box.appendChild(makeEl("p", "", "No feedback from your mentor yet."));
        return;
    }
    const f = list[0];
    box.appendChild(makeEl("p", "", f.message));
    box.appendChild(makeEl("small", "", f.mentorName + ", " + daysAgo(f.date)));
}

async function showAnnouncements() {
    try {
        const data = await api("/api/announcements");
        if (!data.announcements.length) return;
        const box = document.getElementById("announcements");
        data.announcements.slice(0, 2).forEach((a) => {
            const p = makeEl("p", "");
            p.appendChild(makeEl("strong", "", a.title + ": "));
            p.appendChild(document.createTextNode(a.body));
            box.appendChild(p);
        });
        box.hidden = false;
    } catch (e) { /* announcements are optional */ }
}

async function loadDashboard() {
    setText("greeting", "Hi, " + user.name.split(" ")[0]);
    try {
        const d = await api("/api/student/dashboard");
        setText("greeting", "Hi, " + d.name.split(" ")[0]);

        if (!d.onboarded) {
            document.getElementById("setup").hidden = false;
            setText("focus", "Choose your target company to get your roadmap.");
            return;
        }

        setText("focus", d.nextTopic
            ? "Today's focus: " + d.nextTopic.name + " (" + d.nextTopic.area + ")"
            : "You have finished every topic. Great job!");
        setText("streak", d.streak + (d.streak === 1 ? " day" : " days"));

        setText("companyName", d.company.name);
        setText("overallPct", d.overall.pct + "%");
        document.getElementById("overallFill").style.width = d.overall.pct + "%";
        document.getElementById("overallBar").setAttribute("aria-valuenow", d.overall.pct);
        setText("weekly", d.solvedThisWeek + " / " + d.weeklyTarget);
        setText("weeklyNote", "questions this week, " + d.daysLeft + " days to your target date");

        const badge = document.getElementById("statusBadge");
        badge.textContent = d.status.label;
        badge.className = "status-badge status-" + d.status.tone;
        badge.hidden = false;

        showSkills(d.areas);
        showDeadlines(d.upcomingDeadlines);
        showFeedback(d.feedback);
        showAnnouncements();
    } catch (err) {
        const n = document.getElementById("loadError");
        n.textContent = err.message;
        n.hidden = false;
    }
}

if (user) {
    document.getElementById("logout").addEventListener("click", logout);
    loadDashboard();
}
