<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
</head>
<body>
  <p>Bonjour {{ $userName }},</p>
  <p>Votre mot de passe a été réinitialisé par l'administrateur.</p>
  <p>Voici votre nouveau mot de passe :</p>
  <p style="font-size: 18px; font-weight: bold; text-align: center; padding: 16px; background: #f3f4f6; border-radius: 8px;">{{ $newPassword }}</p>
  <p>Nous vous recommandons de changer ce mot de passe après vous être connecté.</p>
</body>
</html>
