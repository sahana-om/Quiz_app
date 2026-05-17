<?php
include "db.php";

header("Content-Type: application/json");

if (!isset($_GET['subject_id'])) {
    echo json_encode(["status" => "error", "message" => "Missing subject_id"]);
    exit;
}

$subject_id = intval($_GET['subject_id']);

$sql = "SELECT question, option_a, option_b, option_c, option_d, correct 
        FROM questions 
        WHERE subject_id = ?
        ORDER BY RAND()
        LIMIT 15";

$stmt = $conn->prepare($sql);
$stmt->bind_param("i", $subject_id);
$stmt->execute();
$res = $stmt->get_result();

$questions = [];

while ($row = $res->fetch_assoc()) {

    // Convert correct option to lowercase (a/b/c/d)
    $correct = strtolower($row['correct']);

    $questions[] = [
        "question" => $row["question"],
        "a" => $row["option_a"],
        "b" => $row["option_b"],
        "c" => $row["option_c"],
        "d" => $row["option_d"],
        "correct" => $correct
    ];
}

echo json_encode([
    "status" => "success",
    "data" => $questions
]);
?>
