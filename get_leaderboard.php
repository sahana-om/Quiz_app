<?php
include "db.php";

$sql = "SELECT l.username, s.subject_name, l.score, l.time_taken, l.date_taken
        FROM leaderboard l
        JOIN subjects s ON l.subject_id = s.id
        ORDER BY l.score DESC, l.time_taken ASC
        LIMIT 20";

$result = $conn->query($sql);

$leaderboard = [];

while ($row = $result->fetch_assoc()) {
    $leaderboard[] = $row;
}

echo json_encode($leaderboard);
?>
