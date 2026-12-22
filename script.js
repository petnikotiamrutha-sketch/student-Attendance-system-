
let students = JSON.parse(localStorage.getItem("students")) || [];
let attendance = JSON.parse(localStorage.getItem("attendance")) || [];

const dateInput = document.getElementById("attendanceDate");

function todayDate() {
    const d = new Date();
    const offset = d.getTimezoneOffset();
    return new Date(d.getTime() - offset * 60000)
        .toISOString().split("T")[0];
}

dateInput.value = todayDate();

function saveData() {
    localStorage.setItem("students", JSON.stringify(students));
    localStorage.setItem("attendance", JSON.stringify(attendance));
}

function addStudent() {
    const name = document.getElementById("studentName").value.trim();
    const roll = document.getElementById("rollNumber").value.trim();
    const dept = document.getElementById("department").value.trim();

    if (!name || !roll || !dept) {
        alert("Please fill all student details!");
        return;
    }

    if (students.some(s => s.roll === roll)) {
        alert("Roll number already exists!");
        return;
    }

    students.push({
        name: name,
        roll: roll,
        dept: dept
    });

    saveData();

    document.getElementById("studentName").value = "";
    document.getElementById("rollNumber").value = "";
    document.getElementById("department").value = "";

    displayStudents();
    alert("Student added successfully!");
}

function markAttendance(roll, status) {
    const date = dateInput.value;

    if (!date) {
        alert("Please select a date!");
        return;
    }

    const existing = attendance.find(
        a => a.roll === roll && a.date === date
    );

    if (existing) {
        existing.status = status;
    } else {
        attendance.push({
            roll: roll,
            date: date,
            status: status
        });
    }

    saveData();
    displayStudents();
}

function deleteStudent(roll) {
    if (!confirm("Are you sure you want to delete this student?")) {
        return;
    }

    students = students.filter(s => s.roll !== roll);
    attendance = attendance.filter(a => a.roll !== roll);

    saveData();
    displayStudents();
}

function displayStudents() {
    const table = document.getElementById("studentTable");
    const search = document.getElementById("searchInput")
        .value.toLowerCase();
    const date = dateInput.value;

    table.innerHTML = "";

    let present = 0;
    let absent = 0;

    const todayRecords = attendance.filter(a => a.date === date);

    todayRecords.forEach(a => {
        if (a.status === "Present") present++;
        if (a.status === "Absent") absent++;
    });

    document.getElementById("totalStudents").textContent =
        students.length;

    document.getElementById("presentCount").textContent = present;
    document.getElementById("absentCount").textContent = absent;

    students.filter(s =>
        s.name.toLowerCase().includes(search) ||
        s.roll.toLowerCase().includes(search) ||
        s.dept.toLowerCase().includes(search)
    ).forEach(s => {

        const record = attendance.find(
            a => a.roll === s.roll && a.date === date
        );

        const status = record ? record.status : "Not Marked";

        const row = document.createElement("tr");

        [s.roll, s.name, s.dept, status].forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const action = document.createElement("td");

        const pBtn = document.createElement("button");
        pBtn.textContent = "Present";
        pBtn.className = "present";
        pBtn.onclick = () => markAttendance(s.roll, "Present");

        const aBtn = document.createElement("button");
        aBtn.textContent = "Absent";
        aBtn.className = "absent";
        aBtn.onclick = () => markAttendance(s.roll, "Absent");

        const dBtn = document.createElement("button");
        dBtn.textContent = "Delete";
        dBtn.className = "delete";
        dBtn.onclick = () => deleteStudent(s.roll);

        action.append(pBtn, aBtn, dBtn);
        row.appendChild(action);

        table.appendChild(row);
    });

    displayHistory();
}

function displayHistory() {
    const historyTable = document.getElementById("historyTable");
    historyTable.innerHTML = "";

    attendance.slice().reverse().forEach(a => {
        const student = students.find(s => s.roll === a.roll);

        if (!student) return;

        const total = attendance.filter(
            x => x.roll === a.roll
        ).length;

        const presentDays = attendance.filter(
            x => x.roll === a.roll && x.status === "Present"
        ).length;

        const percentage = total
            ? ((presentDays / total) * 100).toFixed(1)
            : "0";

        const row = document.createElement("tr");

        [
            a.roll,
            student.name,
            a.date,
            a.status,
            percentage + "%"
        ].forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        historyTable.appendChild(row);
    });
}

dateInput.addEventListener("change", displayStudents);

displayStudents();
