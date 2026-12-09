
<?php

require_once "koneksi.php";

function getTasks() {
    global $conn;

    $query = mysqli_query($conn, "SELECT * FROM tasks ORDER BY created_at DESC");

    $data = [];

    while ($row = mysqli_fetch_assoc($query)) {
        $data[] = $row;
    }

    return $data;
}

function getTaskById($id) {
    global $conn;

    $stmt = mysqli_prepare($conn, "SELECT * FROM tasks WHERE id = ?");
    mysqli_stmt_bind_param($stmt, "i", $id);
    mysqli_stmt_execute($stmt);

    $result = mysqli_stmt_get_result($stmt);
    $data = mysqli_fetch_assoc($result);

    mysqli_stmt_close($stmt);

    return $data;
}

function createTask($data) {
    global $conn;

    $title = $data["title"];
    $description = $data["description"] ?? null;
    $category = $data["category"] ?? null;
    $priority = $data["priority"];
    $status = $data["status"];
    $due_date = $data["due_date"] ?: null;

    $stmt = mysqli_prepare(
        $conn,
        "INSERT INTO tasks (title, description, category, priority, status, due_date)
         VALUES (?, ?, ?, ?, ?, ?)"
    );

    mysqli_stmt_bind_param(
        $stmt,
        "ssssss",
        $title,
        $description,
        $category,
        $priority,
        $status,
        $due_date
    );

    $result = mysqli_stmt_execute($stmt);
    $id = mysqli_insert_id($conn);

    mysqli_stmt_close($stmt);

    return $result ? getTaskById($id) : false;
}

function updateTask($id, $data) {
    global $conn;

    $title = $data["title"];
    $description = $data["description"] ?? null;
    $category = $data["category"] ?? null;
    $priority = $data["priority"];
    $status = $data["status"];
    $due_date = $data["due_date"] ?: null;

    $stmt = mysqli_prepare(
        $conn,
        "UPDATE tasks
         SET title = ?, description = ?, category = ?, priority = ?, status = ?, due_date = ?
         WHERE id = ?"
    );

    mysqli_stmt_bind_param(
        $stmt,
        "ssssssi",
        $title,
        $description,
        $category,
        $priority,
        $status,
        $due_date,
        $id
    );

    $result = mysqli_stmt_execute($stmt);
    $affected = mysqli_stmt_affected_rows($stmt);

    mysqli_stmt_close($stmt);

    return $result && ($affected > 0 || getTaskById($id) !== null);
}

function deleteTask($id) {
    global $conn;

    $stmt = mysqli_prepare($conn, "DELETE FROM tasks WHERE id = ?");
    mysqli_stmt_bind_param($stmt, "i", $id);

    $result = mysqli_stmt_execute($stmt);
    $affected = mysqli_stmt_affected_rows($stmt);

    mysqli_stmt_close($stmt);

    return $result && $affected > 0;
}

?>
