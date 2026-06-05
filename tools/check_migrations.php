<?php
$host='127.0.0.1';
$port=3307;
$user='root';
$pass='';
$schema='crm_db';
try {
    $pdo = new PDO("mysql:host=$host;port=$port;dbname=information_schema;charset=utf8mb4", $user, $pass, [PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION]);
    $sql = "SELECT TABLE_NAME FROM information_schema.tables WHERE table_schema='$schema' AND table_name='migrations'";
    $stmt = $pdo->query($sql);
    $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
    if (empty($rows)) {
        echo "NOT_FOUND\n";
    } else {
        foreach ($rows as $r) {
            echo $r['TABLE_NAME'] . "\n";
        }
    }
} catch (PDOException $e) {
    echo 'ERR: ' . $e->getMessage() . "\n";
}
