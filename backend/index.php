
<?php

header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Content-Type: application/json; charset=UTF-8");
header("Vary: Origin");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(204);
    exit;
}

require_once "function.php";

function response($status, $message, $data = null) {
    http_response_code($status);

    echo json_encode([
        "message" => $message,
        "data" => $data
    ]);

    exit;
}

$method = $_SERVER["REQUEST_METHOD"];
$id = isset($_GET["id"]) ? (int) $_GET["id"] : null;

$input = json_decode(file_get_contents("php://input"), true);

if ($method === "GET") {
    if ($id !== null) {
        $task = getTaskById($id);

        if (!$task) {
            response(404, "Tugas tidak ditemukan.");
        }

        response(200, "Detail tugas berhasil diambil.", $task);
    }

    response(200, "Daftar tugas berhasil diambil.", getTasks());
}

if ($method === "POST" || $method === "PUT") {
    if (!is_array($input)) {
        response(400, "Data yang dikirim tidak valid.");
    }

    $required = ["title", "priority", "status"];

    foreach ($required as $field) {
        if (!isset($input[$field]) || trim((string) $input[$field]) === "") {
            response(400, "Field " . $field . " wajib diisi.");
        }
    }

    if (!in_array($input["priority"], ["Low", "Medium", "High"], true)) {
        response(400, "Prioritas tidak valid.");
    }

    if (!in_array($input["status"], ["To Do", "In Progress", "Completed"], true)) {
        response(400, "Status tidak valid.");
    }

    if (strlen($input["title"]) > 150) {
        response(400, "Judul tugas maksimal 150 karakter.");
    }

    if ($method === "POST") {
        $task = createTask($input);

        if (!$task) {
            response(500, "Tugas gagal ditambahkan.");
        }

        response(201, "Tugas berhasil ditambahkan.", $task);
    }

    if ($id === null || $id <= 0) {
        response(400, "ID tugas tidak valid.");
    }

    if (!getTaskById($id)) {
        response(404, "Tugas tidak ditemukan.");
    }

    $result = updateTask($id, $input);

    if (!$result) {
        response(500, "Tugas gagal diperbarui.");
    }

    response(200, "Tugas berhasil diperbarui.", getTaskById($id));
}

if ($method === "DELETE") {
    if ($id === null || $id <= 0) {
        response(400, "ID tugas tidak valid.");
    }

    if (!getTaskById($id)) {
        response(404, "Tugas tidak ditemukan.");
    }

    if (!deleteTask($id)) {
        response(500, "Tugas gagal dihapus.");
    }

    response(200, "Tugas berhasil dihapus.");
}

response(405, "Metode tidak diizinkan.");

?>
