<?php
include "db.php";

$username = $_POST['username'];
$password = $_POST['password'];

$sql = "SELECT * FROM users WHERE username = ?";
$stmt = $conn->prepare($sql);
$stmt->bind_param("s", $username);
$stmt->execute();
$result = $stmt->get_result();

$response = [];

if ($result->num_rows > 0) {
    $row = $result->fetch_assoc();
    if (password_verify($password, $row['password'])) {
        $response["status"] = "success";
    } else {
        $response["status"] = "error";
        $response["message"] = "Wrong password";
    }
} else {
    $response["status"] = "error";
    $response["message"] = "User not found";
}

echo json_encode($response);
?>
