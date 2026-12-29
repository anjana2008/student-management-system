const API_URL = "/api/students";

let students = [];

// Load students from backend
async function loadStudents() {
    try {
        const response = await fetch(API_URL);
        students = await response.json();

        displayStudents(students);
        updateDashboard();
    } catch (error) {
        alert("Unable to load students");
        console.error(error);
    }
}

// Display student records
function displayStudents(studentList) {
    const tableBody = document.getElementById(
        "studentTableBody"
    );

    tableBody.innerHTML = "";

    if (studentList.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="8">No students found</td>
            </tr>
        `;
        return;
    }

    studentList.forEach(student => {
        const row = document.createElement("tr");

        const values = [
            student.id,
            student.name,
            student.registerNumber,
            student.department,
            student.year,
            student.email,
            student.phone
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const actionCell = document.createElement("td");

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.className = "edit-button";
        editButton.addEventListener("click", () => {
            editStudent(student.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-button";
        deleteButton.addEventListener("click", () => {
            removeStudent(student.id);
        });

        actionCell.appendChild(editButton);
        actionCell.appendChild(deleteButton);

        row.appendChild(actionCell);
        tableBody.appendChild(row);
    });
}

// Update dashboard numbers
function updateDashboard() {
    document.getElementById("totalStudents").textContent =
        students.length;

    const departments = new Set(
        students.map(student => student.department)
    );

    document.getElementById("totalDepartments").textContent =
        departments.size;
}

// Add or update student
document.getElementById("studentForm")
    .addEventListener("submit", async function(event) {

        event.preventDefault();

        const id = document.getElementById("studentId").value;

        const studentData = {
            name: document.getElementById("name").value.trim(),
            registerNumber: document.getElementById("registerNumber").value.trim(),
            department: document.getElementById("department").value,
            year: document.getElementById("year").value,
            email: document.getElementById("email").value.trim(),
            phone: document.getElementById("phone").value.trim()
        };

        const method = id ? "PUT" : "POST";

        const url = id
            ? `${API_URL}/${id}`
            : API_URL;

        try {
            const response = await fetch(url, {
                method: method,
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(studentData)
            });

            const result = await response.json();

            if (!response.ok) {
                alert(result.message);
                return;
            }

            alert(result.message);

            resetForm();
            loadStudents();

        } catch (error) {
            alert("Something went wrong");
            console.error(error);
        }
    });

// Show student details in edit form
function editStudent(id) {
    const student = students.find(
        student => student.id === id
    );

    if (!student) {
        alert("Student not found");
        return;
    }

    document.getElementById("studentId").value = student.id;
    document.getElementById("name").value = student.name;
    document.getElementById("registerNumber").value =
        student.registerNumber;
    document.getElementById("department").value =
        student.department;
    document.getElementById("year").value = student.year;
    document.getElementById("email").value = student.email;
    document.getElementById("phone").value = student.phone;

    document.getElementById("formTitle").textContent =
        "Update Student";

    document.getElementById("submitButton").textContent =
        "Update Student";

    document.getElementById("addStudent").scrollIntoView({
        behavior: "smooth"
    });
}

// Delete student
async function removeStudent(id) {
    const confirmDelete = confirm(
        "Are you sure you want to delete this student?"
    );

    if (!confirmDelete) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        const result = await response.json();

        if (!response.ok) {
            alert(result.message);
            return;
        }

        alert(result.message);
        loadStudents();

    } catch (error) {
        alert("Unable to delete student");
        console.error(error);
    }
}

// Search students
document.getElementById("searchInput")
    .addEventListener("input", function() {

        const searchText = this.value.toLowerCase();

        const filteredStudents = students.filter(student => {
            return (
                student.name.toLowerCase().includes(searchText) ||
                student.registerNumber.toLowerCase().includes(searchText) ||
                student.department.toLowerCase().includes(searchText)
            );
        });

        displayStudents(filteredStudents);
    });

// Reset form
function resetForm() {
    document.getElementById("studentForm").reset();

    document.getElementById("studentId").value = "";

    document.getElementById("formTitle").textContent =
        "Add New Student";

    document.getElementById("submitButton").textContent =
        "Save Student";
}

// Show add form
function showAddForm() {
    resetForm();

    document.getElementById("addStudent").scrollIntoView({
        behavior: "smooth"
    });
}

// Load data when page opens
loadStudents();


const MARK_API = "/api/marks";

let markRecords = [];

// Load students into dropdown
async function loadMarkStudents() {

    const response = await fetch(API_URL);

    const studentList = await response.json();

    const select = document.getElementById("markStudent");

    select.innerHTML =
        '<option value="">Select Student</option>';

    studentList.forEach(student => {

        const option = document.createElement("option");

        option.value = student.id;

        option.textContent =
            student.name + " - " +
            student.registerNumber;

        select.appendChild(option);
    });
}

// Save marks
document.getElementById("markForm")
.addEventListener("submit", async function(event) {

    event.preventDefault();

    const markData = {

        studentId: Number(
            document.getElementById("markStudent").value
        ),

        tamil: Number(
            document.getElementById("tamilMark").value
        ),

        english: Number(
            document.getElementById("englishMark").value
        ),

        core: Number(
            document.getElementById("coreMark").value
        ),

        allied: Number(
            document.getElementById("alliedMark").value
        ),

        skill: Number(
            document.getElementById("skillMark").value
        )
    };

    try {

        const response = await fetch(MARK_API, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(markData)
        });

        const result = await response.json();

        alert(result.message);

        if (response.ok) {
            document.getElementById("markForm").reset();
            loadMarks();
        }

    } catch (error) {
        alert("Unable to save marks");
    }
});

// Load all marks
async function loadMarks() {

    const response = await fetch(MARK_API);

    markRecords = await response.json();

    displayMarks();
}

// Display marks
function displayMarks() {

    const table = document.getElementById("markTableBody");

    table.innerHTML = "";

    markRecords.forEach(record => {

        const student = students.find(
            item => item.id === record.studentId
        );

        if (!student) return;

        const row = document.createElement("tr");

        const values = [
            student.name,
            student.registerNumber,
            record.total,
            record.average,
            record.grade,
            record.result
        ];

        values.forEach(value => {

            const cell = document.createElement("td");

            cell.textContent = value;

            row.appendChild(cell);
        });

        const actionCell = document.createElement("td");

        const editButton = document.createElement("button");

        editButton.textContent = "Edit";
        editButton.className = "edit-button";

        editButton.onclick = function() {
            editMark(record.studentId);
        };

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-button";

        deleteButton.onclick = function() {
            removeMark(record.studentId);
        };

        actionCell.appendChild(editButton);
        actionCell.appendChild(deleteButton);

        row.appendChild(actionCell);

        table.appendChild(row);
    });
}

// Edit marks
function editMark(studentId) {

    const record = markRecords.find(
        item => item.studentId === studentId
    );

    if (!record) return;

    document.getElementById("markStudent").value =
        record.studentId;

    document.getElementById("tamilMark").value =
        record.tamil;

    document.getElementById("englishMark").value =
        record.english;

    document.getElementById("coreMark").value =
        record.core;

    document.getElementById("alliedMark").value =
        record.allied;

    document.getElementById("skillMark").value =
        record.skill;

    document.getElementById("markManagement").scrollIntoView({
        behavior: "smooth"
    });
}

// Delete marks
async function removeMark(studentId) {

    const confirmDelete = confirm(
        "Are you sure you want to delete marks?"
    );

    if (!confirmDelete) return;

    const response = await fetch(
       ' ${MARK_API}/${studentId}',
        {
            method: "DELETE"
        }
    );

    const result = await response.json();

    alert(result.message);

    loadMarks();
}

// Load mark management data
async function initializeMarks() {

    await loadStudents();

    await loadMarkStudents();

    await loadMarks();
}

initializeMarks();