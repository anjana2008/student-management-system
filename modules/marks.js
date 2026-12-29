const fs = require("fs");
const path = require("path");

const filePath = path.join(
    __dirname,
    "../data/marks.json"
);

// Read all marks
function getMarks() {
    const data = fs.readFileSync(filePath, "utf-8");
    return JSON.parse(data);
}

// Save all marks
function saveMarks(marks) {
    fs.writeFileSync(
        filePath,
        JSON.stringify(marks, null, 2)
    );
}

// Add or update marks
function saveStudentMark(data) {
    const records = getMarks();

    const marks = [
        data.tamil,
        data.english,
        data.core,
        data.allied,
        data.skill
    ];

    const total = marks.reduce(
        (sum, mark) => sum + mark, 0
    );

    const average = total / marks.length;

    const result = marks.every(
        mark => mark >= 40
    ) ? "Pass" : "Fail";

    let grade;

    if (average >= 90) {
        grade = "A+";
    } else if (average >= 80) {
        grade = "A";
    } else if (average >= 70) {
        grade = "B";
    } else if (average >= 60) {
        grade = "C";
    } else {
        grade = "D";
    }

    const record = {
        ...data,
        total,
        average,
        grade,
        result
    };

    const index = records.findIndex(
        item => item.studentId === data.studentId
    );

    if (index === -1) {
        records.push(record);
    } else {
        records[index] = record;
    }

    saveMarks(records);

    return record;
}

// Delete marks
function deleteMark(studentId) {
    const records = getMarks();

    const filtered = records.filter(
        item => item.studentId !== studentId
    );

    if (filtered.length === records.length) {
        return false;
    }

    saveMarks(filtered);

    return true;
}

module.exports = {
    getMarks,
    saveStudentMark,
    deleteMark
};