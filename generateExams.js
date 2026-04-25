const fs = require('fs');
const path = require('path');

const streams = ["Engineering", "Medical", "Management", "Law", "Pharmacy", "Arts", "Science", "Commerce", "Agriculture", "Architecture", "Design", "Hotel Management"];
const levels = ["National", "State", "University"];

const baseExams = [
    { n: "JEE Main", f: "Joint Entrance Examination - Main", i: "National Testing Agency (NTA)" },
    { n: "JEE Advanced", f: "Joint Entrance Examination - Advanced", i: "IITs" },
    { n: "NEET", f: "National Eligibility cum Entrance Test", i: "NTA" },
    { n: "CAT", f: "Common Admission Test", i: "IIMs" },
    { n: "GATE", f: "Graduate Aptitude Test in Engineering", i: "IITs" },
    { n: "CLAT", f: "Common Law Admission Test", i: "Consortium of NLUs" },
    { n: "BITSAT", f: "Birla Institute of Technology and Science Admission Test", i: "BITS Pilani" },
    { n: "XAT", f: "Xavier Aptitude Test", i: "XLRI" },
    { n: "CUET", f: "Common University Entrance Test", i: "NTA" },
    { n: "MAT", f: "Management Aptitude Test", i: "AIMA" },
    { n: "AILET", f: "All India Law Entrance Test", i: "National Law University, Delhi" },
    { n: "NATA", f: "National Aptitude Test in Architecture", i: "Council of Architecture" },
    { n: "NIFT", f: "National Institute of Fashion Technology Entrance", i: "NIFT" },
    { n: "UCEED", f: "Undergraduate Common Entrance Examination for Design", i: "IIT Bombay" },
    { n: "SRMJEEE", f: "SRM Joint Engineering Entrance Examination", i: "SRM Institute" },
    { n: "VITEEE", f: "VIT Engineering Entrance Examination", i: "VIT University" }
];

function randomDate(start, end) {
    return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}
function formatDate(d) {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

const dataset = [];
let id = 1;

for (let i = 0; i < 150; i++) {
    // Pick base or generate mock
    let ex;
    if (i < baseExams.length) {
        ex = baseExams[i];
    } else {
        const stream = streams[Math.floor(Math.random() * streams.length)];
        const state = ["AP", "TS", "WB", "MH", "KA", "UP", "MP"][Math.floor(Math.random() * 7)];
        ex = { n: `${state}CET ${Math.random().toString(36).substring(2, 5).toUpperCase()}`, f: `${state} Common Entrance Test`, i: `${state} State Board` };
    }

    let stream = streams[Math.floor(Math.random() * streams.length)];
    if (ex.n.includes("JEE") || ex.n.includes("GATE") || ex.n.includes("VIT")) stream = "Engineering";
    if (ex.n.includes("NEET")) stream = "Medical";
    if (ex.n.includes("CAT") || ex.n.includes("MAT") || ex.n.includes("XAT")) stream = "Management";
    if (ex.n.includes("CLAT") || ex.n.includes("AILET")) stream = "Law";

    let level = levels[Math.floor(Math.random() * levels.length)];
    if (ex.n.includes("JEE") || ex.n.includes("NEET") || ex.n.includes("CAT") || ex.n.includes("CUET")) level = "National";

    // Dates
    const applyDateRaw = randomDate(new Date(2025, 0, 1), new Date(2026, 6, 1));
    const examDateRaw = new Date(applyDateRaw.getTime() + (Math.random() * 60 + 30) * 24 * 60 * 60 * 1000); // 30-90 days later

    // Fee
    const fee = `₹${Math.floor(Math.random() * 25 + 5) * 100}`; // 500 to 3000

    const status = Math.random() > 0.8 ? "Exam Completed" : (Math.random() > 0.5 ? "Applications Open" : "Upcoming");

    dataset.push({
        id: id++,
        Title: `${ex.n} - (${ex.f})`,
        Stream: stream,
        Level: level,
        Status: status,
        ExamDate: formatDate(examDateRaw),
        ApplyBy: formatDate(applyDateRaw),
        Body: ex.i,
        Fee: fee
    });
}

// Convert to CSV
const csvHeaders = ["id", "Title", "Stream", "Level", "Status", "ExamDate", "ApplyBy", "Body", "Fee"];
const csvRows = dataset.map(row =>
    `"${row.id}","${row.Title}","${row.Stream}","${row.Level}","${row.Status}","${row.ExamDate}","${row.ApplyBy}","${row.Body}","${row.Fee}"`
);

const csvString = csvHeaders.join(',') + '\n' + csvRows.join('\n');

const destDir = path.join(__dirname, 'public', 'data');
if (!fs.existsSync(destDir)) fs.mkdirSync(destDir, { recursive: true });

fs.writeFileSync(path.join(destDir, 'simulated_exams.csv'), csvString);
console.log(`Generated simulated_exams.csv with ${dataset.length} items`);
