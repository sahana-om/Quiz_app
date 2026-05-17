<?php
include "db.php";

$username = $_POST["username"];
$subject_id = $_POST["subject_id"];
$score = $_POST["score"];
$time_taken = $_POST["time_taken"];

$sql = "INSERT INTO leaderboard (username, subject_id, score, time_taken) 
        VALUES (?, ?, ?, ?)";

$stmt = $conn->prepare($sql);
$stmt->bind_param("siii", $username, $subject_id, $score, $time_taken);

$response = [];

if ($stmt->execute()) {
    $response["status"] = "success";
} else {
    $response["status"] = "error";
}

echo json_encode($response);
?>
