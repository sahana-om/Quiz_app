<?php
include "db.php";

header("Content-Type: application/json");

$response = [];

// -------------------------
// 1. Check if POST values exist
// -------------------------
if (!isset($_POST['username']) || !isset($_POST['password'])) {
    $response["status"] = "error";
    $response["message"] = "Required data not received.";
    echo json_encode($response);
    exit;
}

$username = trim($_POST['username']);
$password = trim($_POST['password']);

// -------------------------
// 2. Validate empty fields
// -------------------------
if ($username === "" || $password === "") {
    $response["status"] = "error";
    $response["message"] = "Username or password cannot be empty.";
    echo json_encode($response);
    exit;
}

// -------------------------
// 3. Check if username already exists
// -------------------------
$check = $conn->prepare("SELECT id FROM users WHERE username = ?");
$check->bind_param("s", $username);
$check->execute();
$check->store_result();

if ($check->num_rows > 0) {
    $response["status"] = "error";
    $response["message"] = "Username already exists. Try another.";
    echo json_encode($response);
    exit;
}

// -------------------------
// 4. Insert new user
// -------------------------
$hashed = password_hash($password, PASSWORD_DEFAULT);

$sql = "INSERT INTO users (username, password) VALUES (?, ?)";
$stmt = $conn->prepare($sql);

if (!$stmt) {
    $response["status"] = "error";
    $response["message"] = "Database error: " . $conn->error;
    echo json_encode($response);
    exit;
}

$stmt->bind_param("ss", $username, $hashed);

if ($stmt->execute()) {
    $response["status"] = "success";
    $response["message"] = "Registration successful!";
} else {
    $response["status"] = "error";
    $response["message"] = "Registration failed: " . $stmt->error;
}

echo json_encode($response);
?>
