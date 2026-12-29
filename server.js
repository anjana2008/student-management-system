const http = require("http");
const fs = require("fs");
const path = require("path");

const {
    getStudents,
    getStudentById,
    addStudent,
    updateStudent,
    deleteStudent
} = require("./modules/student");

// new mark management
const {
    getMarks,
    saveStudentMark,
    deleteMark
} = require("./modules/marks");

const PORT = 3002;

// Send JSON response
function sendJSON(res, statusCode, data) {
    res.writeHead(statusCode, {
        "Content-Type": "application/json"
    });

    res.end(JSON.stringify(data));
}

// Read request body
function getRequestBody(req) {
    return new Promise((resolve, reject) => {
        let body = "";

        req.on("data", chunk => {
            body += chunk;
        });

        req.on("end", () => {
            try {
                resolve(JSON.parse(body));
            } catch (error) {
                reject(error);
            }
        });

        req.on("error", reject);
    });
}

// Validate student details
function validateStudent(data) {
    const requiredFields = [
        "name",
        "registerNumber",
        "department",
        "year",
        "email",
        "phone"
    ];

    for (const field of requiredFields) {
        if (
            typeof data[field] !== "string" ||
            !data[field].trim()
        ) {
            return `${field} is required`;
        }
    }

    if (!/^\d{10}$/.test(data.phone)) {
        return "Phone must contain 10 digits";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
        return "Enter a valid email address";
    }

    return null;
}

// Serve frontend files
function serveStaticFile(req, res) {
    const url = new URL(req.url, `http://${req.headers.host}`);
    const requestedPath = url.pathname;

    const allowedFiles = {
        "/": "index.html",
        "/index.html": "index.html",
        "/style.css": "style.css",
        "/script.js": "script.js"
    };

    const fileName = allowedFiles[requestedPath];

    if (!fileName) {
        return false;
    }

    const filePath = path.join(
        __dirname,
        "public",
        fileName
    );

    const contentTypes = {
        ".html": "text/html",
        ".css": "text/css",
        ".js": "text/javascript"
    };

    const extension = path.extname(filePath);

    fs.readFile(filePath, (error, content) => {
        if (error) {
            res.writeHead(500, {
                "Content-Type": "text/plain"
            });
            return res.end("Unable to load file");
        }

        res.writeHead(200, {
            "Content-Type": contentTypes[extension]
        });

        res.end(content);
    });

    return true;
}

// Main HTTP server
const server = http.createServer(async (req, res) => {

    const url = new URL(
        req.url,
        `http://${req.headers.host}`
    );

    const pathname = url.pathname;
    const method = req.method;

    // Frontend files
    if (method === "GET" && serveStaticFile(req, res)) {
        return;
    }

    // GET all students
    if (pathname === "/api/students" && method === "GET") {
        return sendJSON(res, 200, getStudents());
    }

    // GET one student
    const studentRoute = pathname.match(
        /^\/api\/students\/(\d+)$/
    );

    if (studentRoute && method === "GET") {
        const id = Number(studentRoute[1]);
        const student = getStudentById(id);

        if (!student) {
            return sendJSON(res, 404, {
                message: "Student not found"
            });
        }

        return sendJSON(res, 200, student);
    }

    // POST - Add student
    if (pathname === "/api/students" && method === "POST") {
        try {
            const data = await getRequestBody(req);
            const error = validateStudent(data);

            if (error) {
                return sendJSON(res, 400, {
                    message: error
                });
            }

            const student = addStudent(data);

            return sendJSON(res, 201, {
                message: "Student added successfully",
                student
            });
        } catch (error) {
            return sendJSON(res, 400, {
                message: "Invalid JSON data"
            });
        }
    }

    // PUT - Update student
    if (studentRoute && method === "PUT") {
        try {
            const id = Number(studentRoute[1]);
            const data = await getRequestBody(req);

            const error = validateStudent(data);

            if (error) {
                return sendJSON(res, 400, {
                    message: error
                });
            }

            const student = updateStudent(id, data);

            if (!student) {
                return sendJSON(res, 404, {
                    message: "Student not found"
                });
            }

            return sendJSON(res, 200, {
                message: "Student updated successfully",
                student
            });
        } catch (error) {
            return sendJSON(res, 400, {
                message: "Invalid JSON data"
            });
        }
    }

    // DELETE - Delete student
    if (studentRoute && method === "DELETE") {
        const id = Number(studentRoute[1]);
        const deleted = deleteStudent(id);

        if (!deleted) {
            return sendJSON(res, 404, {
                message: "Student not found"
            });
        }

        return sendJSON(res, 200, {
            message: "Student deleted successfully"
        });
    }

    // GET all marks
if (pathname === "/api/marks" &&
    method === "GET") {

    return sendJSON(res, 200, getMarks());
}

// POST - Add or update marks
if (pathname === "/api/marks" &&
    method === "POST") {

    try {
        const data = await getRequestBody(req);

        const student = getStudentById(data.studentId);

        if (!student) {
            return sendJSON(res, 404, {
                message: "Student not found"
            });
        }

        const marks = [
            data.tamil,
            data.english,
            data.core,
            data.allied,
            data.skill
        ];

        const valid = marks.every(
            mark => Number.isFinite(mark) &&
                    mark >= 0 &&
                    mark <= 100
        );

        if (!valid) {
            return sendJSON(res, 400, {
                message: "Marks must be between 0 and 100"
            });
        }

        const record = saveStudentMark(data);

        return sendJSON(res, 200, {
            message: "Marks saved successfully",
            record
        });

    } catch (error) {
        return sendJSON(res, 400, {
            message: "Unable to save marks"
        });
    }
}

// DELETE marks
const markRoute = pathname.match(
    /^\/api\/marks\/(\d+)$/
);

if (markRoute && method === "DELETE") {

    const id = Number(markRoute[1]);

    const deleted = deleteMark(id);

    if (!deleted) {
        return sendJSON(res, 404, {
            message: "Marks not found"
        });
    }

    return sendJSON(res, 200, {
        message: "Marks deleted successfully"
    });
}


    // Unknown route
    return sendJSON(res, 404, {
        message: "Route not found"
    });
});

server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
