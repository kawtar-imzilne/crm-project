<?php
$host='127.0.0.1';
$port=3307;
$user='root';
$pass='';
try {
    $pdo = new PDO("mysql:host=$host;port=$port;dbname=information_schema;charset=utf8mb4", $user, $pass, [PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION]);
    $stmt = $pdo->query("SHOW VARIABLES LIKE 'datadir'");
    $row = $stmt->fetch(PDO::FETCH_ASSOC);
    if ($row) {
        echo $row['Value'] . "\n";
    } else {
        echo "NO_DATADIR\n";
    }
} catch (PDOException $e) {
    echo 'ERR: ' . $e->getMessage() . "\n";
}
