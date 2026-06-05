<?php
$host='127.0.0.1';
$port=3307;
$user='root';
$pass='';
$db='crm_db';
$tables=['migrations','users','clients','invoices'];
try {
    $pdo = new PDO("mysql:host=$host;port=$port;dbname=$db;charset=utf8mb4", $user, $pass, [PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION]);
    foreach ($tables as $t) {
        try {
            $stmt = $pdo->query("SELECT COUNT(*) AS c FROM `$t`");
            $c = $stmt->fetch(PDO::FETCH_ASSOC)['c'];
            echo "$t: $c\n";
        } catch (PDOException $e) {
            echo "$t: ERR ({$e->getMessage()})\n";
        }
    }
} catch (PDOException $e) {
    echo 'CONN_ERR: ' . $e->getMessage() . "\n";
}
