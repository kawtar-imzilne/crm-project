<?php
$host='127.0.0.1';
$port=3307;
$user='root';
$pass='';
$db='crm_db';
try {
    $pdo = new PDO("mysql:host=$host;port=$port", $user, $pass, [PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION]);
    $pdo->exec("DROP DATABASE IF EXISTS `$db`");
    echo "DROP_OK\n";
    $pdo->exec("CREATE DATABASE `$db`");
    echo "CREATE_OK\n";
} catch (PDOException $e) {
    echo 'ERR: ' . $e->getMessage() . "\n";
}
