const fs = require('fs');

const streamsArray = [
    { stream: 'Engineering', subjects: ['Computer Science', 'Mechanical', 'Electrical', 'Civil', 'Chemical', 'Aerospace', 'Nuclear', 'Software Engineering', 'Robotics', 'Artificial Intelligence', 'Data Science', 'Automobile Engineering'] },
    { stream: 'Management', subjects: ['Business Administration', 'Marketing Management', 'Financial Analysis', 'Human Resources', 'Supply Chain Management', 'Operations Management', 'International Business', 'Retail Management', 'Entrepreneurship', 'Hospitality', 'Healthcare Management'] },
    { stream: 'Science', subjects: ['Physics', 'Chemistry', 'Mathematics', 'Biology', 'Biotechnology', 'Environmental Science', 'Geology', 'Astronomy', 'Microbiology', 'Forensic Science', 'Neuroscience'] },
    { stream: 'Medical', subjects: ['General Medicine', 'Dental Surgery', 'Nursing', 'Pharmacy', 'Physiotherapy', 'Ayurveda', 'Homeopathy', 'Optometry', 'Medical Lab Tech', 'Radiography'] },
    { stream: 'Arts', subjects: ['English Literature', 'History', 'Political Science', 'Sociology', 'Psychology', 'Economics', 'Philosophy', 'Fine Arts', 'Journalism', 'Mass Communication', 'Linguistics'] },
    { stream: 'Design', subjects: ['Fashion Design', 'Interior Design', 'Graphic Design', 'Industrial Design', 'Animation', 'UI/UX Design', 'Textile Design', 'Jewellery Design', 'Game Design'] }
];

const degreeTypesArray = ['Postgraduate', 'Undergraduate', 'Diploma', 'Doctorate', 'Certification'];
const modes = ['Online', 'Offline'];

function randomChoice(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}

const prefixUndergraduate = ['Bachelors in', 'B.Sc in', 'B.A. in', 'B.E. in', 'B.Tech in'];
const prefixPostgraduate = ['Masters in', 'M.Sc in', 'M.A. in', 'MBA in', 'Advanced Masters in'];
const prefixCertification = ['Certification in', 'Professional Certificate in', 'Fundamentals of', 'Executive Program in', 'Bootcamp in'];
const prefixDiploma = ['Diploma in', 'Advanced Diploma in', 'PG Diploma in'];
const prefixDoctorate = ['Ph.D. in', 'Doctorate in', 'D.Sc in', 'Research Program in'];

let csvContent = 'id,Title,Stream,Degree_Type,Mode,Duration,Fee,Description\n';

for (let i = 1; i <= 650; i++) {
    const streamObj = randomChoice(streamsArray);
    const stream = streamObj.stream;
    const subject = randomChoice(streamObj.subjects);
    const degree = randomChoice(degreeTypesArray);
    const mode = randomChoice(modes);
    
    let title = subject;
    let duration = '2.0 years';
    
    if (degree === 'Undergraduate') {
        title = `${randomChoice(prefixUndergraduate)} ${subject}`;
        duration = '4.0 years';
    } else if (degree === 'Postgraduate') {
        title = `${randomChoice(prefixPostgraduate)} ${subject}`;
        duration = '2.0 years';
    } else if (degree === 'Certification') {
        title = `${randomChoice(prefixCertification)} ${subject}`;
        duration = (Math.random() > 0.5 ? '0.5 years' : '1.0 years');
    } else if (degree === 'Diploma') {
        title = `${randomChoice(prefixDiploma)} ${subject}`;
        duration = (Math.random() > 0.5 ? '1.0 years' : '2.0 years');
    } else if (degree === 'Doctorate') {
        title = `${randomChoice(prefixDoctorate)} ${subject}`;
        duration = '5.0 years';
    }
    
    // Fee logic
    const feeMin = (Math.random() * 2 + 0.5).toFixed(1);
    const feeMax = (parseFloat(feeMin) + (Math.random() * 1.5 + 0.5)).toFixed(1);
    const fee = `₹${feeMin}-${feeMax} Lakhs`;
    
    const desc = `This globally recognized ${degree.toLowerCase()} program provides profound understanding and expertise in ${subject}. It is designed for students seeking theoretical depth and practical proficiency. Students will get hands-on experience, lab exposure, and comprehensive career development in the ${stream} industry.`;
    
    // escaping quotes if any
    const safeTitle = title.replace(/"/g, '""');
    const safeDesc = desc.replace(/"/g, '""');
    
    csvContent += `${i},"${safeTitle}","${stream}","${degree}","${mode}","${duration}","${fee}","${safeDesc}"\n`;
}

try {
    fs.mkdirSync('./public/data', { recursive: true });
} catch(e) {}

fs.writeFileSync('./public/data/simulated_courses.csv', csvContent);
console.log('Successfully generated highly realistic dataset at public/data/simulated_courses.csv');
