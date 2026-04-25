const fs = require('fs');
const path = require('path');

const prefixes = ["Institute of Technology", "Engineering College", "University of Management", "National Institute", "Global University", "College of Engineering", "Institute of Higher Education", "Science and Arts College", "Academy of Technology", "School of Business", "Polytechnic Institute", "Medical Academy", "School of Design", "Law Campus"];
const names = ["Bharath", "Visvesvaraya", "Sardar Patel", "Gandhi", "Apex", "Zenith", "Horizon", "Pinnacle", "Vertex", "Summit", "Prime", "Elite", "Stellar", "Noble", "Royal", "Imperial", "Crown", "Majestic", "Grand", "Premier", "Alpha", "Omega", "Infinity", "Eternity", "Cosmos", "Galaxy", "Universe", "Aurora", "Nova", "Luminescence", "Spark", "Flame", "Phoenix", "Titan", "Olympian", "Spartan"];
const cities = ["Mumbai", "Delhi", "Bangalore", "Hyderabad", "Ahmedabad", "Chennai", "Kolkata", "Surat", "Pune", "Jaipur", "Lucknow", "Kanpur", "Nagpur", "Indore", "Thane", "Bhopal", "Visakhapatnam", "Pimpri-Chinchwad", "Patna", "Vadodara", "Ghaziabad", "Ludhiana", "Agra", "Nashik", "Faridabad", "Meerut", "Rajkot", "Varanasi", "Srinagar", "Aurangabad", "Dhanbad", "Amritsar", "Allahabad", "Ranchi", "Howrah", "Jabalpur", "Gwalior", "Vijayawada", "Jodhpur", "Madurai", "Raipur", "Kota", "Guwahati", "Chandigarh"];
const states = {"Mumbai":"Maharashtra", "Delhi":"Delhi", "Bangalore":"Karnataka", "Hyderabad":"Telangana", "Ahmedabad":"Gujarat", "Chennai":"Tamil Nadu", "Kolkata":"West Bengal", "Pune":"Maharashtra", "Jaipur":"Rajasthan", "Lucknow":"Uttar Pradesh"};

const dataset = [];
let id = 1;

for (let i = 0; i < 4250; i++) {
    const city = cities[Math.floor(Math.random() * cities.length)];
    const state = states[city] || "Other State";
    
    // Create random diverse names
    const r = Math.random();
    let name;
    if (r < 0.4) {
        name = `${names[Math.floor(Math.random() * names.length)]} ${prefixes[Math.floor(Math.random() * prefixes.length)]}`;
    } else if (r < 0.8) {
        name = `${city} ${prefixes[Math.floor(Math.random() * prefixes.length)]}`;
    } else {
        name = `${names[Math.floor(Math.random() * names.length)]} ${names[Math.floor(Math.random() * names.length)]} ${prefixes[Math.floor(Math.random() * prefixes.length)]}`;
    }

    const rating = (Math.random() * (5.0 - 3.0) + 3.0).toFixed(1);
    
    let tags = [];
    if(name.includes("Engineering") || name.includes("Technology") || name.includes("Polytechnic")) tags.push("Engineering");
    if(name.includes("Business") || name.includes("Management")) tags.push("Management");
    if(name.includes("Medical") || name.includes("Dental")) tags.push("Medical", "Healthcare");
    if(name.includes("Design")) tags.push("Design");
    if(name.includes("Law")) tags.push("Law");
    if(name.includes("Arts") || name.includes("Science")) tags.push("Arts", "Science");
    if(tags.length === 0) tags.push("Arts", "Commerce");

    const placementRate = Math.floor(Math.random() * (100 - 50) + 50) + "% Placement";
    const feeInfo = "₹" + (Math.floor(Math.random() * (15 - 1) + 1)) + "L - ₹" + (Math.floor(Math.random() * (30 - 15) + 15)) + "L";

    dataset.push({
        id: id++,
        College_Name: name,
        City: `${city}, ${state}`,
        Rating: rating,
        Tags: tags.join("|"),
        Placement: placementRate,
        Fee: feeInfo
    });
}

// Convert to CSV
const csvHeaders = ["id", "College_Name", "City", "Rating", "Tags", "Placement", "Fee"];
const csvRows = dataset.map(row => 
    `"${row.id}","${row.College_Name}","${row.City}","${row.Rating}","${row.Tags}","${row.Placement}","${row.Fee}"`
);

const csvString = csvHeaders.join(',') + '\n' + csvRows.join('\n');

const destDir = path.join(__dirname, 'public', 'data');
if (!fs.existsSync(destDir)) fs.mkdirSync(destDir, { recursive: true });

fs.writeFileSync(path.join(destDir, 'simulated_colleges.csv'), csvString);
console.log(`Generated simulated_colleges.csv with ${dataset.length} items`);
