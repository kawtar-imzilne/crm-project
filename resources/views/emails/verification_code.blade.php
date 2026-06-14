<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
</head>
<body>
  <p>Bonjour,</p>
  <p>Nous avons reçu une demande de réinitialisation de votre mot de passe.</p>
  <p>Voici votre code de vérification :</p>
  <p style="font-size: 24px; font-weight: bold; letter-spacing: 4px; text-align: center; padding: 16px; background: #f3f4f6; border-radius: 8px;">{{ $code }}</p>
  <p>Ce code expire dans {{ $expires }} minutes.</p>
  <p>Si vous n'avez pas demandé cette réinitialisation, ignorez cet e-mail.</p>
</body>
</html>
