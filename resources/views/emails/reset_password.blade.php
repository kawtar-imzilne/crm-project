<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
</head>
<body>
  <p>Bonjour,</p>
  <p>Nous avons reçu une demande de réinitialisation de mot de passe. Cliquez sur le lien ci-dessous pour définir un nouveau mot de passe. Ce lien expire dans {{ $expires }} minutes.</p>
  <p><a href="{{ $url }}">Réinitialiser mon mot de passe</a></p>
  <p>Si vous n'avez pas demandé cette réinitialisation, ignorez cet e-mail.</p>
</body>
</html>
